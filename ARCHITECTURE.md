# GymOS: Fitness Social Application Architecture

## 1. Project Structure
The project will follow a feature-based architecture within a modern React stack (Vite, React, Tailwind CSS, Supabase).

```text
src/
├── assets/          # Static assets, icons
├── components/      # Reusable UI components
│   ├── ui/          # Generic UI (buttons, modals, skeleton loaders)
│   ├── feed/        # Feed components (PostCard, InfiniteFeed)
│   ├── profile/     # Profile sections (Certificates, Activity)
│   └── tracker/     # Workout tracking components
├── features/        # Feature-specific logic
│   ├── auth/
│   ├── workouts/
│   └── networking/
├── hooks/           # Custom React hooks (useAuth, useInfinitePosts)
├── lib/             # Third-party wrappers (Supabase client)
├── pages/           # Route pages (Login, Home, Profile)
├── store/           # Global state (Zustand)
├── types/           # TypeScript definitions
└── utils/           # Helper functions (formatting, validation)
```

## 2. Data Model Design (Supabase PostgreSQL)

**`users`**
* `id` (UUID, PK)
* `username` (String, Unique)
* `full_name` (String)
* `avatar_url` (String)
* `bio` (Text)
* `fitness_goals` (Text[])
* `account_type` (Enum: 'public', 'private', 'vendor')
* `created_at` (Timestamp)

**`followers`**
* `follower_id` (UUID, FK -> users.id)
* `following_id` (UUID, FK -> users.id)
* `status` (Enum: 'pending', 'accepted') # Used for private accounts
* `created_at` (Timestamp)
* *Primary Key: (follower_id, following_id)*

**`posts`**
* `id` (UUID, PK)
* `user_id` (UUID, FK -> users.id)
* `content` (Text)
* `media_urls` (Text[])
* `post_type` (Enum: 'user', 'vendor_product', 'workout_highlight')
* `price` (Decimal, Nullable) # For vendor products
* `created_at` (Timestamp)

**`workouts`**
* `id` (UUID, PK)
* `user_id` (UUID, FK -> users.id)
* `title` (String) # e.g., "Chest & Triceps"
* `duration_minutes` (Int)
* `notes` (Text)
* `created_at` (Timestamp)

**`certificates`**
* `id` (UUID, PK)
* `user_id` (UUID, FK -> users.id)
* `title` (String)
* `issuer` (String)
* `image_url` (String)
* `issue_date` (Date)

## 3. Privacy-Aware Data Access Logic

We will leverage **Row Level Security (RLS)** in PostgreSQL (via Supabase) to enforce privacy natively at the database level, ensuring fast and secure reads.

**Policies for `posts`:**
1. **Public Accounts:** `SELECT` allowed if the post's `user_id` has `account_type = 'public'`.
2. **Private Accounts:** `SELECT` allowed if the requesting user is the owner OR the requesting user has an `accepted` record in the `followers` table for the post's `user_id`.
3. **Vendors:** Vendor posts are always public.

**Policies for `profiles`:**
* Anyone can view basic profile info (username, full name, avatar).
* Detailed info (workouts, certificates) follows the same public/private logic as posts.

## 4. Key Components / Modules

* **`InfiniteFeed`**: A highly optimized virtualized list for the social feed, loading posts in chunks and rendering only what's on screen.
* **`PostCard`**: Displays post content. Dynamically renders user vs. vendor post UI. Includes lazy-loaded images.
* **`WorkoutTrackerForm`**: An offline-capable or optimistically updated form for quickly logging daily exercises.
* **`ProfileHeader`**: The LinkedIn-style top section displaying goals, streak, and connect/follow actions.
* **`SkeletonLoaders`**: Component-specific loading states for Feed, Profile, and Workouts to prevent layout shifts.

## 5. Optimized Data Fetching Strategy

* **Tool**: React Query (TanStack Query) for caching, background refetching, and pagination.
* **Infinite Querying**: Use `useInfiniteQuery` for the feed, passing cursors to the database for fast sequential reads.
* **Prefetching**: When a user hovers over a profile link, we prefetch the basic profile data so the transition is instant.
* **Stale-While-Revalidate**: Serve cached feed data instantly while silently fetching the latest posts in the background.
* **Selective Subscriptions**: Use Supabase Realtime *only* for specific high-value events like receiving a new follow request, not the entire feed.

## 6. Image Handling Strategy

* **Uploads**: Direct to Supabase Storage.
* **Compression**: Client-side compression using `browser-image-compression` before upload to save bandwidth and storage.
* **Delivery**: Utilize Supabase Image Transformations (or a CDN like Cloudinary/Imgix) to serve optimized WebP formats and dynamically resize images based on device screen width.
* **Rendering**: Use native `<img loading="lazy" />` combined with a dominant-color placeholder or low-quality image placeholder (LQIP) during load.

## 7. Step-by-Step Implementation Plan

1. **Phase 1: Foundation**
   * Initialize Vite + React + Tailwind project (already present in workspace).
   * Set up Supabase project, schemas, and RLS policies.
   * Configure state management and routing.
2. **Phase 2: Authentication & Core Setup**
   * Implement Login / Signup flow.
   * Build onboarding flow (Public/Private/Vendor selection).
3. **Phase 3: The Profile (The "LinkedIn" Aspect)**
   * Build the profile page UI (stats, goals, streak).
   * Implement Certificate upload and display.
   * Implement Follow/Connect logic (Requests vs Direct Follow).
4. **Phase 4: The Feed (The "Instagram" Aspect)**
   * Build the feed UI with Skeleton loaders.
   * Implement infinite scrolling and data fetching.
   * Add post creation (images + text).
5. **Phase 5: Fitness Tracking**
   * Build workout logging interface.
   * Display workout history on the profile.
6. **Phase 6: Vendor Integration & Polish**
   * Implement vendor product posts.
   * Apply final performance audits (Lighthouse, React Profiler).
   * Add micro-animations and polish the minimalist aesthetic.
