/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ms: {
          blue: '#0f6cbd',
          blueHover: '#115ea3',
          blueLight: '#eff6fc',
          blueBorder: '#c7e0f4',
          bg: '#f5f7fa',
          surface: '#ffffff',
          border: '#e1dfdd',
          borderLight: '#edebe9',
          text: '#242424',
          textMuted: '#616161',
          success: '#107c41',
          successBg: '#dff6dd',
          warning: '#797775',
          warningBg: '#fff4ce',
          danger: '#c50f1f',
          dangerBg: '#fde7e9',
        }
      },
      boxShadow: {
        'ms-card': '0 1.6px 3.6px 0 rgba(0, 0, 0, 0.132), 0 0.3px 0.9px 0 rgba(0, 0, 0, 0.108)',
        'ms-card-hover': '0 3.2px 7.2px 0 rgba(0, 0, 0, 0.132), 0 0.6px 1.8px 0 rgba(0, 0, 0, 0.108)',
        'ms-modal': '0 25.6px 57.6px 0 rgba(0, 0, 0, 0.22), 0 4.8px 14.4px 0 rgba(0, 0, 0, 0.18)',
        'ms-subtle': '0 2px 4px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
