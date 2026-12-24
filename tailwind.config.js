/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        milk: {
          // From the login background
          blue: "#1D3FA8",
          sun: "#FFB02E",
          wave: "#8FB4F5",
          foam: "#CFE3FC",
          sky: "#EAF5FE",
          // Added for ledges and states
          navy: "#142C78",
          amber: "#C97F0A",
          red: "#C62F3B",
          maroon: "#8A1C26",
          mist: "#DCE6F2",
          slate: "#4A5A82",
        },
      },
      fontFamily: {
        // Must match the name the font is loaded under.
        button: ["Nunito_800ExtraBold"],
      },
    },
  },
  plugins: [],
};
