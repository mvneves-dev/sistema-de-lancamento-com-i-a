import { addDays, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Cartao, Selo, Titulo, Vazio } from "../components/ui";
import { COR_FASE } from "../lib/calendario";
import { cols } from "../lib/colecoes";
import { doLanc } from "../lib/calculos";
import { diaSemana, hm, iso } from "../lib/datas";
import type { Dados } from "../lib/useDados";
import type { Lancamento, Peca } from "../lib/tipos";

const COR_STATUS: Record<string, string> = { rascunho: "amarelo", a_escrever: "amarelo", aprovada: "azul", enviada: "verde", publicada: "verde" };
const NOME_STATUS: Record<string, string> = { rascunho: "Rascunho", a_escrever: "A escrever", aprovada: "Aprovada", enviada: "Enviada", publicada: "Publicada" };

export default function Calendario({ d, l, recarregar, abrirPeca }: { d: Dados; l: Lancamento; recarregar: () => void; abrirPeca: (id: string) => void }) {
  const x = doLanc(l, d);
  const [arrastando, setArrastando] = useState("");
  const dias: Record<string, { pecas: Peca[]; tarefas: typeof x.tarefas }> = {};
  x.pecas.forEach((p) => { const k = p.quando.slice(0, 10); (dias[k] ??= { pecas: [], tarefas: [] }).pecas.push(p); });
  x.tarefas.forEach((t) => { const k = t.data.slice(0, 10); (dias[k] ??= { pecas: [], tarefas: [] }).tarefas.push(t); });
  const chaves = Object.keys(dias).sort();

  async function mover(id: string, novoDia: string) {
    const p = x.pecas.find((q) => q.id === id);
    if (!p || p.status === "enviada" || p.status === "publicada" || p.quando.startsWith(novoDia)) return;
    await cols.pecas.atualizar(id, { quando: novoDia + p.quando.slice(10) });
    recarregar();
  }
  async function deslocar(p: Peca, n: number) {
    await cols.pecas.atualizar(p.id, { quando: iso(addDays(parseISO(p.quando), n)) });
    recarregar();
  }

  if (!chaves.length) return <div className="p-4 lg:p-8"><Titulo>Calendário</Titulo><Vazio titulo="Calendário vazio" texto="Este lançamento ainda não tem peças." /></div>;

  return (
    <div className="p-4 lg:p-8">
      <Titulo sub="Arraste uma peça para outro dia, ou use as setas. Peças já feitas não se movem.">Calendário</Titulo>
      <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {chaves.map((k) => (
          <div key={k} onDragOver={(e) => e.preventDefault()} onDrop={() => arrastando && mover(arrastando, k)}>
            <Cartao className={k === iso(new Date()).slice(0, 10) ? "border-emerald-500" : ""}>
              <h3 className="mb-2 text-sm font-semibold capitalize">{diaSemana(k + "T12:00:00")}</h3>
              <ul className="space-y-2">
                {dias[k].pecas.map((p) => {
                  const travada = p.status === "enviada" || p.status === "publicada";
                  return (
                    <li key={p.id} draggable={!travada} onDragStart={() => setArrastando(p.id)} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2 text-sm">
                      <span className={`h-8 w-1.5 shrink-0 rounded ${COR_FASE[p.fase]}`} />
                      <button onClick={() => abrirPeca(p.id)} className="min-h-[44px] flex-1 text-left">
                        <span className="block font-medium">{hm(p.quando)} · {p.objetivo}</span>
                        <Selo cor={COR_STATUS[p.status]}>{NOME_STATUS[p.status]}</Selo>
                      </button>
                      {!travada && (
                        <span className="flex">
                          <button aria-label="Dia anterior" className="flex h-11 w-11 shrink-0 items-center justify-center" onClick={() => deslocar(p, -1)}><ChevronLeft size={18} /></button>
                          <button aria-label="Próximo dia" className="flex h-11 w-11 shrink-0 items-center justify-center" onClick={() => deslocar(p, 1)}><ChevronRight size={18} /></button>
                        </span>
                      )}
                    </li>
                  );
                })}
                {dias[k].tarefas.map((t) => (
                  <li key={t.id} className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 text-sm">
                    <span className="h-6 w-1.5 rounded bg-slate-300" />
                    <span className={t.feita ? "text-slate-400 line-through" : ""}>Tarefa: {t.descricao}</span>
                  </li>
                ))}
              </ul>
            </Cartao>
          </div>
        ))}
      </div>
    </div>
  );
}
