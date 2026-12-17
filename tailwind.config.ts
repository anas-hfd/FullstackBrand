// FullstackBrand
import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          dark: '#1a1a1a',
          light: '#f2f2f2',
        },
        brand: {
          light: '#00CC60',
          dark: '#00CC60',
          electric: '#22C55E',
          obsidian: '#1a1a1a',
          offwhite: '#f2f2f2',
        },
      },
    },
  },
  plugins: [],
} satisfies Config
