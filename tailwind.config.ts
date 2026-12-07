import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        grunge: {
          primary: "#2E2E2E",      // Faded Black (Superfície escura, fundo de contraste)
          secondary: "#B5A642",    // Dirty Yellow (Atenção, badges de sob encomenda)
          tertiary: "#8C2727",     // Muted Red (Bordas, alertas de urgência)
          neutral: "#E9E1D4",      // Off-White (Superfície clara, fundo de cards)
          surface: "#6B8E23",      // Olive Drab (Badges de pronta entrega, detalhes)
          accent: "#3B5998",       // Denim Blue (Acentos secundários)
          warm: "#A84700",         // Burnt Orange (CTA secundário quente)
          concrete: "#7A7A7A",     // Concrete Grey (Bordas atenuadas, linhas)
        },
      },
      fontFamily: {
        mono: ['"Courier New"', "Courier", "monospace"],
        heading: ['"Courier New"', "Courier", "monospace"],
      },
      boxShadow: {
        'grunge-card': '4px 4px 0px 0px #2E2E2E',
        'grunge-button': '3px 3px 0px 0px #2E2E2E',
        'grunge-tape': '0 2px 4px rgba(46, 46, 46, 0.25)',
      },
      borderRadius: {
        DEFAULT: '8px',
        md: '8px',
      }
    },
  },
  plugins: [],
};

export default config;
