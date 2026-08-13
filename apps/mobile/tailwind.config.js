/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#fdfaf6",
        foreground: "#221a12",
        surface: "#ffffff",
        border: "#e7ddd0",
        muted: "#8a7a68",
        primary: "#b5651d",
        "primary-foreground": "#fffaf3",
        success: "#1a7f4e",
        "success-bg": "#e6f5ec",
        warning: "#a16207",
        "warning-bg": "#fdf3d9",
        danger: "#b91c1c",
        "danger-bg": "#fbe9e9",
      },
    },
  },
  plugins: [],
};
