/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cmd: {
          bg: '#070b11',
          panel: '#0e141d',
          panel2: '#121a25',
          border: '#1c2735',
          line: '#26344a',
          accent: '#00e0d4',     // cian (info / nominal)
          warn: '#ff7a1a',       // ámbar tactical (acento de marca)
          danger: '#ff3b5c',     // rojo coral (crítico)
          ok: '#34d399',
          ink: '#cbd5e1',
          dim: '#5a6a82'
        }
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace']
      },
      animation: {
        'pulse-fast': 'pulse 0.8s ease-in-out infinite',
        'flicker': 'flicker 2.4s infinite',
        'tick': 'tick 2s steps(2) infinite',
        'sweep': 'sweep 6s linear infinite'
      },
      keyframes: {
        flicker: {
          '0%,19%,21%,23%,25%,54%,56%,100%': { opacity: 1 },
          '20%,24%,55%': { opacity: 0.55 }
        },
        tick: {
          '0%,100%': { opacity: 1 },
          '50%': { opacity: 0.25 }
        },
        sweep: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' }
        }
      }
    }
  },
  plugins: []
};
