import PupusaIlustracion from "../PupusaIlustracion";

// Comal visto desde arriba con tres pupusas recién hechas, vapor y aros de color.
export default function PortadaComal() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]" aria-hidden="true">
      <div className="absolute -inset-8 rounded-full bg-[conic-gradient(from_120deg,#FFB703,#D83B1F,#0E9F96,#3E9B4F,#FFB703)] opacity-25 blur-3xl animate-flotar-lento" />

      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,#17655a,#042420_68%)] shadow-[inset_0_0_0_10px_#031b18,inset_0_18px_55px_rgba(0,0,0,.78),0_40px_70px_-30px_rgba(4,25,22,.85)] ring-2 ring-maiz/40" />
      <div className="absolute inset-[6%] rounded-full border-2 border-dashed border-maiz/30 animate-girar-lento" />
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(255,183,3,.16),transparent_70%)]" />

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
        className="absolute -top-7 left-1/2 h-24 w-28 -translate-x-1/2 text-crema/40"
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

      <span className="absolute right-0 top-8 rounded-full border border-maiz/50 bg-comal/95 px-3 py-1.5 text-xs font-bold text-maiz shadow-lg animate-flotar">
        Al momento
      </span>
      <span className="absolute bottom-10 left-0 -rotate-3 rounded-full bg-maiz px-3 py-1.5 text-xs font-bold text-comal shadow-maiz">
        Maíz de verdad
      </span>

      {/* Confeti de color alrededor del comal */}
      <span className="absolute left-[4%] top-[18%] h-3 w-3 rounded-full bg-turquesa animate-flotar" style={{ animationDelay: "-1s" }} />
      <span className="absolute right-[6%] bottom-[22%] h-2.5 w-2.5 rounded-full bg-terracota animate-flotar" style={{ animationDelay: "-3s" }} />
      <span className="absolute right-[14%] top-[4%] h-2 w-2 rounded-full bg-maiz animate-flotar-lento" style={{ animationDelay: "-2s" }} />
      <span className="absolute left-[10%] bottom-[6%] h-2 w-2 rounded-sm rotate-45 bg-loroco animate-flotar-lento" style={{ animationDelay: "-5s" }} />
    </div>
  );
}
