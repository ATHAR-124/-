import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: "hsl(45 90% 58%)",
        // Dark-first palette: warm gold accents on near-black surfaces.
        brand: {
          50: "#1d170c",
          100: "#2b210f",
          200: "#4a3617",
          300: "#8a672a",
          400: "#c79a2f",
          500: "#d4ad45",
          600: "#dfc46f",
          700: "#ecdca8",
          800: "#f6efd6",
          900: "#fbf8ef",
        },
        sand: {
          50: "#080a0d",
          100: "#101319",
          200: "#1c2028",
        },
        ink: {
          50: "#101319",
          100: "#191d24",
          200: "#2a303a",
          300: "#4b5563",
          400: "#758093",
          500: "#98a2b3",
          600: "#b6becb",
          700: "#d3d9e2",
          800: "#e7ebf1",
          900: "#f5f7fa",
        },
        // Semantic status colors, tuned for the dark surfaces above.
        success: "#5fd39a",
        warning: "#e8c15a",
        danger: "#f4797f",
        info: "#7cc4ff",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(0, 0, 0, 0.65)",
        glow: "0 18px 60px -18px rgba(212, 173, 69, 0.45)",
      },
      fontFamily: {
        sans: ["Tajawal", "Inter", "system-ui", "sans-serif"],
      },
      keyframes: {
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "float-slower": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "float-slow": "float-slow 6s ease-in-out infinite",
        "float-slower": "float-slower 8s ease-in-out infinite",
      },
    },
  },
};

export default config;

