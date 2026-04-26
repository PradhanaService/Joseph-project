/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gym: {
          black: "#F3F4F6",  // Using 'black' as the main background name to avoid breaking existing usages, but it's now light gray
          green: "#2563EB",  // Main accent is now a clean athletic blue
          red: "#EF4444",    // Lighter red for visibility on white
          amber: "#F59E0B"   // Lighter amber
        }
      },
      fontFamily: {
        heading: ['"Outfit"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif']
      }
    },
  },
  plugins: [],
}
