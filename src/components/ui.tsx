import { ReactNode, useEffect, useState } from "react";
import { falta } from "../lib/datas";

export const campo =
  "w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500";

const ESTILOS = {
  primario: "bg-emerald-600 text-white hover:bg-emerald-700",
  neutro: "bg-white text-slate-800 border border-slate-300 hover:bg-slate-50",
  perigo: "bg-white text-red-600 border border-red-300 hover:bg-red-50",
};

export function Botao(p: {
  children: ReactNode; onClick?: () => void; tipo?: keyof typeof ESTILOS; disabled?: boolean; className?: string; submit?: boolean;
}) {
  return (
    <button
      type={p.submit ? "submit" : "button"}
      onClick={p.onClick}
      disabled={p.disabled}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${ESTILOS[p.tipo ?? "primario"]} ${p.className ?? ""}`}
    >
      {p.children}
    </button>
  );
}

export function Cartao({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>{children}</section>;
}

export function Barra({ valor, total, cor = "bg-emerald-500" }: { valor: number; total: number; cor?: string }) {
  const pct = total > 0 ? Math.min(100, Math.round((valor / total) * 100)) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div className={`h-full rounded-full ${cor}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const SELOS: Record<string, string> = {
  verde: "bg-emerald-100 text-emerald-800",
  amarelo: "bg-amber-100 text-amber-800",
  cinza: "bg-slate-100 text-slate-700",
  azul: "bg-sky-100 text-sky-800",
  vermelho: "bg-red-100 text-red-700",
};
export function Selo({ cor = "cinza", children }: { cor?: string; children: ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${SELOS[cor]}`}>{children}</span>;
}

export function Titulo({ children, sub, acao }: { children: ReactNode; sub?: string; acao?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{children}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {acao}
    </div>
  );
}

export function Contagem({ iso }: { iso: string }) {
  const [, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);
  const f = falta(iso);
  return <span>{f ? `faltam ${f}` : "já passou"}</span>;
}

export function Aviso({ children, cor = "amarelo" }: { children: ReactNode; cor?: "amarelo" | "vermelho" | "azul" }) {
  const c = { amarelo: "border-amber-300 bg-amber-50 text-amber-900", vermelho: "border-red-300 bg-red-50 text-red-800", azul: "border-sky-300 bg-sky-50 text-sky-900" }[cor];
  return <div className={`rounded-lg border px-3 py-2 text-sm ${c}`}>{children}</div>;
}

export function Vazio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="font-medium text-slate-800">{titulo}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{texto}</p>
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </div>
  );
}

export async function copiar(t: string) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch {
    return false;
  }
}
