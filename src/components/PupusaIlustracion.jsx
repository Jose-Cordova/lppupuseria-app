import { useId } from "react";

// Ilustración SVG de una pupusa recién salida del comal. El relleno asomado cambia
// según el nombre del producto (queso, frijol, loroco, chicharrón, revuelta).
const RELLENOS = {
  queso: ["#FFF4D8", "#F2D795"],
  frijol: ["#8B5B36", "#6B4225"],
  loroco: ["#6F8D4C", "#54703A"],
  chicharron: ["#C9763A", "#A65826"],
};

const TODOS = [RELLENOS.queso, RELLENOS.frijol, RELLENOS.loroco, RELLENOS.chicharron];

function elegirRelleno(variante) {
  const texto = String(variante ?? "").toLowerCase();
  if (texto.includes("loroco")) return [RELLENOS.loroco, RELLENOS.queso];
  if (texto.includes("revuelta")) return [RELLENOS.frijol, RELLENOS.chicharron, RELLENOS.queso];
  if (texto.includes("chicharr")) return [RELLENOS.chicharron, RELLENOS.queso];
  if (texto.includes("frijol")) return [RELLENOS.frijol, RELLENOS.queso];
  const suma =
    typeof variante === "number"
      ? variante
      : [...String(variante ?? "")].reduce((s, c) => s + c.charCodeAt(0), 0);
  return [TODOS[Math.abs(suma) % TODOS.length], RELLENOS.queso];
}

export default function PupusaIlustracion({ variante = 0, className = "" }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gradId = `masa-${uid}`;
  const sombraId = `sombra-${uid}`;
  const [colorA, colorB, colorC = colorA] = elegirRelleno(variante);

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="Pupusa artesanal"
    >
      <defs>
        <radialGradient id={gradId} cx="36%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#F8E2AB" />
          <stop offset="52%" stopColor="#E8BF70" />
          <stop offset="100%" stopColor="#C8923F" />
        </radialGradient>
        <radialGradient id={sombraId} cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="rgba(60,32,12,0)" />
          <stop offset="100%" stopColor="rgba(60,32,12,.35)" />
        </radialGradient>
      </defs>

      <ellipse cx="103" cy="114" rx="82" ry="76" fill="rgba(24,14,9,.22)" />
      <circle cx="100" cy="100" r="80" fill={`url(#${gradId})`} />
      <circle cx="100" cy="100" r="80" fill={`url(#${sombraId})`} />
      <circle cx="100" cy="100" r="80" fill="none" stroke="#A8742F" strokeOpacity=".55" strokeWidth="2.5" />

      {/* marcas del comal */}
      <ellipse cx="64" cy="70" rx="18" ry="7" fill="#7E4A1E" opacity=".2" transform="rotate(-28 64 70)" />
      <ellipse cx="131" cy="60" rx="14" ry="5.5" fill="#7E4A1E" opacity=".18" transform="rotate(32 131 60)" />
      <ellipse cx="143" cy="122" rx="15" ry="6" fill="#7E4A1E" opacity=".2" transform="rotate(-40 143 122)" />
      <ellipse cx="68" cy="141" rx="14" ry="5" fill="#7E4A1E" opacity=".16" transform="rotate(24 68 141)" />

      {/* relleno asomando por las grietas */}
      <circle cx="76" cy="86" r="7.5" fill={colorA} opacity=".9" />
      <circle cx="104" cy="72" r="5.5" fill={colorB} opacity=".9" />
      <circle cx="128" cy="92" r="8" fill={colorA} opacity=".88" />
      <circle cx="112" cy="110" r="6" fill={colorB} opacity=".9" />
      <circle cx="92" cy="120" r="7" fill={colorC} opacity=".9" />
      <circle cx="130" cy="121" r="4.5" fill={colorC} opacity=".85" />
      <circle cx="72" cy="112" r="4.5" fill={colorB} opacity=".8" />

      {/* grietas suaves */}
      <path d="M62 96c10 4 18 2 26-4s14-10 24-10" fill="none" stroke="#9A6628" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
      <path d="M96 132c8-6 16-6 24-2s16 6 26 2" fill="none" stroke="#9A6628" strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" />

      {/* brillo */}
      <path d="M46 66c12-22 36-36 60-38" fill="none" stroke="#FFF5D9" strokeOpacity=".65" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
