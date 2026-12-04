import { useEffect, useState } from "react";
import EditorPeca from "../components/EditorPeca";
import { Selo, Titulo, campo, Vazio } from "../components/ui";
import { FASES } from "../lib/calendario";
import { doLanc } from "../lib/calculos";
import { dmy, hm } from "../lib/datas";
import type { Dados } from "../lib/useDados";
import type { Lancamento } from "../lib/tipos";

const STATUS = ["a_escrever", "rascunho", "aprovada", "enviada", "publicada"];
const NOME: Record<string, string> = { a_escrever: "A escrever", rascunho: "Rascunho", aprovada: "Aprovada", enviada: "Enviada", publicada: "Publicada" };
const CANAL: Record<string, string> = { email: "E-mail", instagram: "Instagram", whatsapp_grupo: "Grupo de WhatsApp", pagina: "Página" };

export default function Pecas({ d, l, recarregar, selecionada }: { d: Dados; l: Lancamento; recarregar: () => void; selecionada?: string }) {
  const x = doLanc(l, d);
  const [fase, setFase] = useState("");
  const [canal, setCanal] = useState("");
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState<string | undefined>(selecionada);
  useEffect(() => setSel(selecionada), [selecionada]);

  const lista = x.pecas
    .filter((p) => (!fase || p.fase === fase) && (!canal || p.canal === canal) && (!status || p.status === status))
    .sort((a, b) => a.quando.localeCompare(b.quando));
  const atual = x.pecas.find((p) => p.id === sel);

  return (
    <div className="p-4 lg:p-8">
      <Titulo sub="Nada sai sem a sua aprovação.">Peças</Titulo>
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <div>
          <div className="mb-3 grid grid-cols-3 gap-2">
            <select className={campo} value={fase} onChange={(e) => setFase(e.target.value)} aria-label="Fase"><option value="">Fase</option>{FASES.map((f) => <option key={f}>{f}</option>)}</select>
            <select className={campo} value={canal} onChange={(e) => setCanal(e.target.value)} aria-label="Canal"><option value="">Canal</option>{Object.entries(CANAL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <select className={campo} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="">Status</option>{STATUS.map((s) => <option key={s} value={s}>{NOME[s]}</option>)}</select>
          </div>
          {!lista.length && <Vazio titulo="Nenhuma peça com esse filtro" texto="Limpe os filtros para ver todas." />}
          <ul className="max-h-[70vh] space-y-2 overflow-y-auto">
            {lista.map((p) => (
              <li key={p.id}>
                <button onClick={() => setSel(p.id)} className={`min-h-[44px] w-full rounded-lg border bg-white p-3 text-left text-sm ${sel === p.id ? "border-emerald-500 ring-1 ring-emerald-500" : "border-slate-200"}`}>
                  <span className="block font-medium">{p.objetivo}</span>
                  <span className="block text-xs text-slate-500">{CANAL[p.canal]} · {dmy(p.quando)} {hm(p.quando)} · {p.fase}</span>
                  <Selo cor={p.status === "aprovada" ? "azul" : p.status === "enviada" || p.status === "publicada" ? "verde" : "amarelo"}>{NOME[p.status]}</Selo>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          {atual ? <EditorPeca peca={atual} l={l} vendidas={x.vendas.length} recarregar={recarregar} /> : <Vazio titulo="Escolha uma peça" texto="Toque em uma peça da lista para editar, conferir o fiscal e aprovar." />}
        </div>
      </div>
    </div>
  );
}
