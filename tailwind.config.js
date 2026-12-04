/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: '#02040a',
        midnight: '#040816',
        navy: {
          800: '#0f1d40',
          850: '#0a132c',
          900: '#060c1f',
          950: '#030612',
        },
        electric: {
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
      boxShadow: {
        glass: '0 16px 48px rgba(2, 4, 14, 0.45)',
        'glow-blue': '0 0 32px -6px rgba(37, 99, 235, 0.45)',
        'glow-cyan': '0 0 28px -6px rgba(34, 211, 238, 0.35)',
        'glow-violet': '0 0 32px -6px rgba(139, 92, 246, 0.38)',
        'glow-emerald': '0 0 28px -6px rgba(16, 185, 129, 0.35)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        spinSlow: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        spinReverse: {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        scanLine: {
          '0%, 100%': { transform: 'translateY(-14px)', opacity: '0.35' },
          '50%': { transform: 'translateY(14px)', opacity: '0.9' },
        },
        wavePulse: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 4.5s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.28s ease-out',
        'spin-slow': 'spinSlow 22s linear infinite',
        'spin-reverse': 'spinReverse 16s linear infinite',
        'scan-line': 'scanLine 3s ease-in-out infinite',
        'wave-pulse': 'wavePulse 1.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
