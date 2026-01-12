// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        background: '#F7F9FB', // Soft Canva White/Blue
        primary: '#7D2AE8',    // Lenga Purple (Vibrant but professional)
        secondary: '#00C4CC',  // Canva Cyan
        surface: '#FFFFFF',    // Pure White for Cards
        text: '#0E1318',       // Deep Charcoal (Easier on eyes than Black)
        muted: '#6B7280',      // Soft Gray for labels
      },
      fontFamily: {
        sans: ['var(--font-montserrat)', 'Montserrat', 'sans-serif'],
        heading: ['var(--font-league)', 'League Spartan', 'sans-serif'], // The "Canva" feel
      },
    },
  },
}