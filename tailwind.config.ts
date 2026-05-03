import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#C96442',
          'orange-strong': '#B5523A',
          'orange-soft': '#E48F75',
          blue: '#2563EB',
          'blue-strong': '#1D4ED8',
          green: '#059669',
          purple: '#7C3AED',
          red: '#DC2626',
        },
        ink: { DEFAULT: '#1A1814', 2: '#3D3833' },
        mute: '#6B6258',
        line: '#E5DCD0',
        paper: '#FAF6F1',
        tint: {
          cream: '#FDF6EC',
          'cream-strong': '#F8EAD2',
          blue: '#EFF6FF',
          'blue-strong': '#DBEAFE',
          green: '#ECFDF5',
          'green-strong': '#D1FAE5',
          peach: '#FFF1E8',
          'peach-strong': '#FFD9BF',
          rose: '#FEF2F2',
          'rose-strong': '#FEE2E2',
          violet: '#F5F3FF',
          'violet-strong': '#EDE9FE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Source Serif 4', 'Georgia', 'serif'],
      },
      fontSize: {
        hero: ['44px', { lineHeight: '1.05', letterSpacing: '-0.015em' }],
        'stat-num': ['36px', { lineHeight: '1' }],
        callout: ['22px', { lineHeight: '1.2' }],
        'section-h': ['22px', { lineHeight: '1.2' }],
        'sub-h': ['18px', { lineHeight: '1.2' }],
        body: ['17px', { lineHeight: '1.3' }],
        sub: ['14px', { lineHeight: '1.3' }],
        micro: ['12px', { lineHeight: '1.3' }],
      },
      backdropBlur: {
        xs: '4px',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'caret-blink': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out both',
        'caret-blink': 'caret-blink 900ms steps(1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
