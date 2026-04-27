export type Role = "gym_admin" | "member" | "coach" | "vendor";

export interface User {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role?: Role;
  gymId?: string | null; // null for vendors not linked to a gym
  createdAt: string; // ISO string representation of timestamp
  fcmToken?: string;
  // Profile Portfolio Fields
  headline?: string;
  location?: string;
  about?: string;
  connectionsCount?: number;
  currentGym?: string;
  streak?: number;
  membershipDaysLeft?: number;
  certifications?: { name: string; issuer: string; date: string }[];
  achievements?: { title: string; desc: string; date: string }[];
}
