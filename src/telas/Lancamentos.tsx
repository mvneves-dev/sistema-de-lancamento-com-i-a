import { Plus, Rocket } from "lucide-react";
import { Barra, Botao, Cartao, Contagem, Selo, Titulo, Vazio } from "../components/ui";
import { doLanc } from "../lib/calculos";
import { dmyHm, proximaData } from "../lib/datas";
import type { Dados } from "../lib/useDados";
import { criarExemplo } from "../lib/exemplo";
import { cols } from "../lib/colecoes";
import { useState } from "react";
import { criarLancamento } from "../lib/criacao";

type Props = { d: Dados; ativo?: string; abrir: (id: string) => void; novo: () => void; recarregar: () => void };

export default function Lancamentos({ d, abrir, novo, recarregar }: Props) {
  const [ocupado, setOcupado] = useState(""); const [erro, setErro] = useState("");
  async function carregarExemplo() {
    const cfg = await cols.cfg.listar();
    await Promise.all(cfg.filter((c) => c.chave === "exemplo_apagado").map((c) => cols.cfg.remover(c.id)));
    await criarExemplo();
    recarregar();
  }
  return (
    <div className="p-4 lg:p-8">
      <Titulo sub="Cada lançamento tem o seu calendário, as suas peças e o seu painel." acao={<Botao onClick={novo}><Plus size={18} />Novo lançamento</Botao>}>
        Lançamentos
      </Titulo>
      {erro && <p role="alert" className="mb-3 text-sm text-red-700">{erro}</p>}
      {d.lanc.filter(l => l.criacao_id && l.calendario_pronto === false).map(l => <Cartao key={l.id} className="mb-3 space-y-2">
        <p className="text-sm">O calendário de {l.nome} ainda precisa ser concluído.</p>
        <Botao disabled={!!ocupado} onClick={async () => {
          setOcupado(l.id); setErro("");
          try { await criarLancamento(l, l.criacao_id); await recarregar(); }
          catch { setErro("Não consegui concluir o calendário. Tente de novo para retomar o mesmo lançamento."); }
          finally { setOcupado(""); }
        }}>Concluir calendário pendente</Botao>
      </Cartao>)}
      {!d.lanc.length ? (
        <Vazio titulo="Nenhum lançamento ainda" texto="Crie o primeiro em quatro passos, ou veja o sistema funcionando com um lançamento de exemplo.">
          <div className="flex flex-wrap gap-2">
            <Botao onClick={novo}>Criar meu lançamento</Botao>
            <Botao tipo="neutro" onClick={carregarExemplo}>Ver exemplo</Botao>
          </div>
        </Vazio>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {d.lanc.map((l) => {
            const x = doLanc(l, d);
            const prox = proximaData(l);
            return (
              <button key={l.id} onClick={() => abrir(l.id)} className="text-left">
                <Cartao className="h-full transition hover:border-emerald-400">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold"><Rocket size={18} className="text-emerald-600" />{l.nome}</div>
                    <Selo cor={l.status === "no_ar" ? "verde" : l.status === "encerrado" ? "cinza" : "amarelo"}>
                      {l.status === "no_ar" ? "No ar" : l.status === "encerrado" ? "Encerrado" : "Rascunho"}
                    </Selo>
                  </div>
                  <p className="mb-3 text-sm text-slate-500">
                    {prox ? <>{prox.rotulo}: {dmyHm(prox.iso)} · <b className="text-slate-700"><Contagem iso={prox.iso} /></b></> : "Todas as datas já passaram"}
                  </p>
                  <div className="space-y-3 text-xs text-slate-600">
                    <div><div className="mb-1 flex justify-between"><span>Inscritos</span><span>{x.inter.length} de {l.meta_inscritos}</span></div><Barra valor={x.inter.length} total={l.meta_inscritos} cor="bg-sky-500" /></div>
                    <div><div className="mb-1 flex justify-between"><span>Vendas</span><span>{x.vendas.length} de {l.meta_vendas}</span></div><Barra valor={x.vendas.length} total={l.meta_vendas} /></div>
                    <div><div className="mb-1 flex justify-between"><span>Feito</span><span>{x.pct}%</span></div><Barra valor={x.feitas} total={x.pecas.length} cor="bg-violet-500" /></div>
                  </div>
                </Cartao>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
