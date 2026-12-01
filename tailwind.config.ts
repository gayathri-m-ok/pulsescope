import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['var(--font-jakarta)', 'sans-serif'], mono: ['var(--font-mono)', 'monospace'] },
      colors: { obsidian: '#07090E', indigo: { DEFAULT: '#6366F1' }, cyan: { DEFAULT: '#06B6D4' }, emerald: { DEFAULT: '#10B981' } },
    },
  },
  plugins: [],
};
export default config;
