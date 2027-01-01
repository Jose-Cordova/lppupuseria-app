// Marca de LPPupusería: sello de pupusa en el comal + palabra en Bricolage Grotesque.
export default function Marca({ compacta = false, className = "", tamano = "md" }) {
  const caja = tamano === "sm" ? "h-8 w-8" : "h-10 w-10";
  const letra = tamano === "sm" ? "text-lg" : "text-xl sm:text-2xl";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`grid ${caja} shrink-0 place-items-center rounded-full bg-maiz text-comal shadow-[inset_0_-3px_0_rgba(43,29,22,.22)] ring-2 ring-maiz/25`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-[68%] w-[68%]" fill="none">
          <circle cx="12" cy="12" r="9" fill="#F2CE7C" stroke="#8A5A22" strokeWidth="1.4" />
          <ellipse cx="9.2" cy="9.6" rx="1.8" ry="1" fill="#9C5B25" opacity=".55" transform="rotate(-25 9.2 9.6)" />
          <ellipse cx="14.6" cy="10.2" rx="1.5" ry=".9" fill="#9C5B25" opacity=".5" transform="rotate(20 14.6 10.2)" />
          <ellipse cx="11" cy="14.4" rx="1.6" ry=".9" fill="#9C5B25" opacity=".5" transform="rotate(10 11 14.4)" />
          <circle cx="15" cy="14" r="1" fill="#3E9B4F" />
        </svg>
      </span>
      {!compacta && (
        <span className={`font-display ${letra} font-bold leading-none tracking-tight`}>
          LPPupusería
        </span>
      )}
    </span>
  );
}
