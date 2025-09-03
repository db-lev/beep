import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        tan: {
          100: "var(--tan-100)",
          300: "var(--tan-300)",
          700: "var(--tan-700)",
        },
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        orbit1: {
          "0%": { 
            transform: "rotate(0deg) translateX(15px) rotate(0deg)",
            opacity: "1",
          },
          "50%": { 
            transform: "rotate(180deg) translateX(15px) rotate(-180deg)",
            opacity: "0.6",
          },
          "100%": { 
            transform: "rotate(360deg) translateX(15px) rotate(-360deg)",
            opacity: "1",
          },
        },
        orbit2: {
          "0%": { 
            transform: "rotate(180deg) translateX(15px) rotate(-180deg)",
            opacity: "0.6",
          },
          "50%": { 
            transform: "rotate(360deg) translateX(15px) rotate(-360deg)",
            opacity: "1",
          },
          "100%": { 
            transform: "rotate(540deg) translateX(15px) rotate(-540deg)",
            opacity: "0.6",
          },
        },
        textFade: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        loadingDots: {
          "0%": { content: '""' },
          "25%": { content: '"."' },
          "50%": { content: '".."' },
          "75%": { content: '"..."' },
          "100%": { content: '""' },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "orbit-1": "orbit1 5s linear infinite",
        "orbit-2": "orbit2 5s linear infinite",
        "text-fade": "textFade 2s ease-in-out infinite",
        "loading-dots": "loadingDots 1.5s steps(4, end) infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
