export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        schibsted: ['"Schibsted Grotesk"', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        noto: ['"Noto Sans"', 'sans-serif'],
        fustat: ['Fustat', 'sans-serif'],
      },
      colors: {
        ink: '#000000',
        gray505: '#505050',
        lightgray: '#f8f8f8',
        darkbadge: '#0e1311',
      },
    },
  },
  plugins: [],
}
