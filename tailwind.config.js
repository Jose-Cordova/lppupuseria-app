/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        masa: "#F6ECDA",
        crema: "#FFF9EF",
        papel: "#FFFDF8",
        tinta: "#2B1D16",
        comal: "#241711",
        "comal-2": "#33231B",
        maiz: "#E2A63B",
        "maiz-soft": "#F5E2B8",
        terracota: "#B8452A",
        "terracota-dark": "#93331F",
        loroco: "#567544",
        frijol: "#7A5134",
        borde: "rgba(43, 29, 22, 0.12)",
        "borde-fuerte": "rgba(43, 29, 22, 0.22)",
        exito: "#3F6F4A",
        "exito-bg": "#E6F0E2",
        alerta: "#8A5A00",
        "alerta-bg": "#FBEDC8",
        peligro: "#A83224",
        "peligro-bg": "#F9E2DC",
        info: "#3F5F7A",
        "info-bg": "#E5EEF5",
      },
      fontFamily: {
        display: ['"Fraunces Variable"', "Fraunces", "Georgia", "serif"],
        sans: ['"DM Sans Variable"', '"DM Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        papel: "0 1px 2px rgba(43,29,22,.04), 0 10px 30px -18px rgba(43,29,22,.25)",
        dialogo: "0 28px 70px -24px rgba(24,14,9,.55)",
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
      },
      animation: {
        aparecer: "aparecer .28s cubic-bezier(.23,1,.32,1) both",
        "escala-suave": "escala-suave .2s cubic-bezier(.23,1,.32,1) both",
        "deslizar-derecha": "deslizar-derecha .26s cubic-bezier(.23,1,.32,1) both",
      },
    },
  },
  plugins: [],
};
