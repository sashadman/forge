import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './config/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    './utils/**/*.{js,ts,jsx,tsx,mdx}',
    './types/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ara: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          blue: 'var(--blue)',
          'blue-muted': 'var(--blue-muted)',
          'blue-fill': 'var(--blue-fill)',
          'blue-hover': 'var(--blue-hover)',
          'orange-muted': 'var(--orange-muted)',
          'orange-fill': 'var(--orange-fill)',
          'orange-hover': 'var(--orange-hover)',
          border: 'var(--border)',
          'border-blue': 'var(--border-blue)',
          'border-orange': 'var(--border-orange)',
        },
      },
      textColor: {
        // Keep existing type hierarchy on the same navy scale as shared components.
        slate: {
          400: 'var(--text-muted)',
          500: 'var(--text-muted)',
          600: 'var(--text-secondary)',
          700: 'var(--text-secondary)',
          800: 'var(--text-primary)',
          900: 'var(--text-primary)',
          950: 'var(--text-primary)',
        },
      },
      fontFamily: {
        display: ['var(--font-barlow)', 'Barlow', 'sans-serif'],
        body:    ['var(--font-dm-sans)', 'DM Sans', 'sans-serif'],
        mono:    ['var(--font-jetbrains)', 'JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: 'var(--panel-shadow)',
        'card-hover': '0 12px 32px rgb(29 70 118 / 15%)',
      },
      animation: {
        'xp-shimmer':    'xp-shimmer 2s ease-in-out infinite',
        'pulse-glow':    'pulse-glow 2.5s ease-in-out infinite',
        'fade-in-up':    'fade-in-up 0.4s cubic-bezier(0.16,1,0.3,1) both',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}

export default config
