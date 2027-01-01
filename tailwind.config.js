/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        masa: "#F3F7EA",
        crema: "#FCFDF7",
        papel: "#FFFFFF",
        tinta: "#0E2A25",
        comal: "#063B36",
        "comal-2": "#0B5148",
        maiz: "#FFB703",
        "maiz-soft": "#FFEBBA",
        terracota: "#D83B1F",
        "terracota-dark": "#B02B12",
        loroco: "#3E9B4F",
        frijol: "#6B4423",
        turquesa: "#0E9F96",
        "turquesa-soft": "#DDF4F1",
        borde: "rgba(14, 42, 37, 0.12)",
        "borde-fuerte": "rgba(14, 42, 37, 0.24)",
        exito: "#1E7A45",
        "exito-bg": "#DDF3E4",
        alerta: "#8A5300",
        "alerta-bg": "#FFEFC2",
        peligro: "#C02A20",
        "peligro-bg": "#FCE1DC",
        info: "#0E6F8A",
        "info-bg": "#DDF2F7",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ['"Plus Jakarta Sans Variable"', '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        papel: "0 1px 2px rgba(14,42,37,.05), 0 14px 34px -20px rgba(14,42,37,.28)",
        dialogo: "0 30px 80px -28px rgba(4,25,22,.55)",
        coral: "0 12px 28px -12px rgba(216,59,31,.75)",
        maiz: "0 12px 30px -12px rgba(255,183,3,.85)",
      },
      keyframes: {
        aparecer: {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "escala-suave": {
          from: { opacity: "0", transform: "scale(.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "deslizar-derecha": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        flotar: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(2deg)" },
        },
        "flotar-lento": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(0, -18px) scale(1.04)" },
        },
        "girar-lento": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        aparecer: "aparecer .28s cubic-bezier(.23,1,.32,1) both",
        "escala-suave": "escala-suave .2s cubic-bezier(.23,1,.32,1) both",
        "deslizar-derecha": "deslizar-derecha .26s cubic-bezier(.23,1,.32,1) both",
        flotar: "flotar 6s ease-in-out infinite",
        "flotar-lento": "flotar-lento 9s ease-in-out infinite",
        "girar-lento": "girar-lento 28s linear infinite",
      },
    },
  },
  plugins: [],
};
