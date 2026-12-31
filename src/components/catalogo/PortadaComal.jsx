import PupusaIlustracion from "../PupusaIlustracion";

// Comal visto desde arriba con tres pupusas recién hechas y vapor.
export default function PortadaComal() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]" aria-hidden="true">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,#4a2f22,#1c110c_68%)] shadow-[inset_0_0_0_10px_#120b07,inset_0_18px_55px_rgba(0,0,0,.78),0_40px_70px_-30px_rgba(0,0,0,.85)] ring-1 ring-white/10" />
      <div className="absolute inset-[7%] rounded-full border border-maiz/20" />
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(226,166,59,.12),transparent_70%)]" />

      <PupusaIlustracion
        variante="queso"
        className="absolute left-[12%] top-[20%] h-[37%] w-[37%] -rotate-12 drop-shadow-[0_16px_18px_rgba(0,0,0,.55)]"
      />
      <PupusaIlustracion
        variante="revuelta"
        className="absolute right-[11%] top-[15%] h-[36%] w-[36%] rotate-12 drop-shadow-[0_16px_18px_rgba(0,0,0,.55)]"
      />
      <PupusaIlustracion
        variante="loroco"
        className="absolute bottom-[9%] left-[31%] h-[40%] w-[40%] rotate-3 drop-shadow-[0_18px_20px_rgba(0,0,0,.55)]"
      />

      <svg
        className="absolute -top-7 left-1/2 h-24 w-28 -translate-x-1/2 text-crema/35"
        viewBox="0 0 120 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M35 95c-8-14 8-20 2-34s6-20 6-20" className="animate-pulse" />
        <path d="M62 98c-9-16 9-22 2-38s7-22 7-22" />
        <path d="M90 95c-8-14 7-20 2-34s6-18 6-18" className="animate-pulse" />
      </svg>

      <span className="absolute right-0 top-8 rounded-full border border-maiz/30 bg-comal/95 px-3 py-1.5 text-xs font-semibold text-maiz shadow-lg">
        Al momento
      </span>
      <span className="absolute bottom-10 left-0 -rotate-3 rounded-full bg-maiz px-3 py-1.5 text-xs font-bold text-comal shadow-lg">
        Maíz de verdad
      </span>
    </div>
  );
}
