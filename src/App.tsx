import { BarChart3, CalendarCheck, CalendarDays, FileText, Globe, LayoutDashboard, MoreHorizontal, Rocket, Users, X, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { Aviso, Botao } from "./components/ui";
import { apagarExemplo } from "./lib/exemplo";
import { useDados } from "./lib/useDados";
import type { Lancamento } from "./lib/tipos";
import Calendario from "./telas/Calendario";
import Hoje from "./telas/Hoje";
import Interessados from "./telas/Interessados";
import Lancamentos from "./telas/Lancamentos";
import NovoLancamento from "./telas/Novo";
import Painel from "./telas/Painel";
import Pagina from "./telas/Pagina";
import Pecas from "./telas/Pecas";
import Relatorio from "./telas/Relatorio";
import Integracoes from "./telas/Integracoes";

const ITENS = [
  { id: "lancamentos", nome: "LanÃ§amentos", Icone: Rocket },
  { id: "hoje", nome: "Hoje", Icone: CalendarCheck },
  { id: "painel", nome: "Painel", Icone: LayoutDashboard },
  { id: "calendario", nome: "CalendÃ¡rio", Icone: CalendarDays },
  { id: "pecas", nome: "PeÃ§as", Icone: FileText },
  { id: "pagina", nome: "PÃ¡gina", Icone: Globe },
  { id: "interessados", nome: "Interessados", Icone: Users },
  { id: "relatorio", nome: "RelatÃ³rio", Icone: BarChart3 },
  { id: "ajustes", nome: "Ajustes", Icone: Settings },
] as const;
const PRINCIPAIS = ["lancamentos", "hoje", "painel", "calendario"];

export default function App() {
  const { d, carregando, erro, recarregar } = useDados();
  const [tela, setTela] = useState<string>("hoje");
  const [ativoId, setAtivoId] = useState<string>();
  const [pecaId, setPecaId] = useState<string>();
  const [novo, setNovo] = useState<{ inicial?: Lancamento } | null>(null);
  const [apagando, setApagando] = useState(false);
  const [mais, setMais] = useState(false);

  useEffect(() => {
    if (!mais) return;
    const fechar = (evento: KeyboardEvent) => { if (evento.key === "Escape") setMais(false); };
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [mais]);

  const l = d.lanc.find((x) => x.id === ativoId) ?? d.lanc[0];
  const ir = (t: string) => { setNovo(null); setTela(t); setMais(false); window.scrollTo(0, 0); };
  const abrirPeca = (id: string) => { setPecaId(id); ir("pecas"); };

  async function tirarExemplo() {
    setApagando(true);
    await apagarExemplo(d);
    setApagando(false);
    setAtivoId(undefined);
    ir("lancamentos");
    recarregar();
  }

  let conteudo;
  if (carregando) conteudo = <p className="p-8 text-slate-500">Carregando o seu sistema...</p>;
  else if (erro) conteudo = <div className="p-8"><Aviso cor="vermelho">{erro}</Aviso><div className="mt-3"><Botao onClick={recarregar}>Tentar de novo</Botao></div></div>;
  else if (novo) conteudo = <NovoLancamento inicial={novo.inicial} cancelar={() => setNovo(null)} pronto={(id) => { setAtivoId(id); setNovo(null); setTela("calendario"); recarregar(); }} />;
  else if (tela === "lancamentos" || !l) conteudo = <Lancamentos d={d} abrir={(id) => { setAtivoId(id); setTela("painel"); }} novo={() => setNovo({})} recarregar={recarregar} />;
  else if (tela === "hoje") conteudo = <Hoje d={d} l={l} recarregar={recarregar} abrirPeca={abrirPeca} abrirAjustes={() => ir("ajustes")} />;
  else if (tela === "painel") conteudo = <Painel d={d} l={l} />;
  else if (tela === "calendario") conteudo = <Calendario d={d} l={l} recarregar={recarregar} abrirPeca={abrirPeca} />;
  else if (tela === "pecas") conteudo = <Pecas d={d} l={l} recarregar={recarregar} selecionada={pecaId} />;
  else if (tela === "pagina") conteudo = <Pagina d={d} l={l} recarregar={recarregar} />;
  else if (tela === "interessados") conteudo = <Interessados d={d} l={l} recarregar={recarregar} />;
  else if (tela === "ajustes") conteudo = <Integracoes />;
  else if (tela === "relatorio") conteudo = <Relatorio d={d} l={l} duplicar={(x) => setNovo({ inicial: x })} />;
  else conteudo = <Relatorio d={d} l={l} duplicar={(x) => setNovo({ inicial: x })} />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col bg-slate-900 p-4 text-slate-200 lg:flex">
        <div className="mb-6 flex items-center gap-2 px-2 text-base font-semibold text-white"><Rocket className="text-emerald-400" size={22} />Lançamento digital</div>
        <nav className="space-y-1">
          {ITENS.map(({ id, nome, Icone }) => (
            <button key={id} onClick={() => ir(id)} className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm ${tela === id && !novo ? "bg-emerald-600 text-white" : "hover:bg-slate-800"}`}>
              <Icone size={18} />{nome}
            </button>
          ))}
        </nav>
        {l && <p className="mt-auto truncate px-2 text-xs text-slate-400">LanÃ§amento: {l.nome}</p>}
      </aside>

      {l?.exemplo && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-100 px-4 py-2 text-sm text-amber-900">
          <span><b>Dados de exemplo.</b> Nada aqui Ã© real e nenhum envio Ã© feito para estes contatos.</span>
          <Botao tipo="neutro" disabled={apagando} onClick={tirarExemplo} className="!min-h-[44px]">{apagando ? "Apagando..." : "Apagar exemplo"}</Botao>
        </div>
      )}
      <main className="pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-8">{conteudo}</main>

      {mais && (
        <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMais(false)}>
          <section role="dialog" aria-modal="true" aria-label="Mais telas do lanÃ§amento" className="absolute inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] max-h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] overflow-y-auto rounded-t-2xl bg-white p-4" onClick={e => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between gap-3"><h2 className="font-semibold">Seu lanÃ§amento</h2><button aria-label="Fechar mais telas" onClick={() => setMais(false)} className="flex h-11 w-11 shrink-0 items-center justify-center"><X size={20} /></button></div>
            <div className="grid grid-cols-2 gap-2">
              {ITENS.filter(({ id }) => !PRINCIPAIS.includes(id)).map(({ id, nome, Icone }) => (
                <button key={id} onClick={() => ir(id)} className={`flex min-h-14 items-center gap-2 rounded-lg px-3 text-sm ${tela === id && !novo ? "bg-emerald-50 font-semibold text-emerald-700" : "bg-slate-100 text-slate-700"}`}><Icone size={20} className="shrink-0" />{nome}</button>
              ))}
            </div>
          </section>
        </div>
      )}
      <nav aria-label="NavegaÃ§Ã£o do lanÃ§amento" className="fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)] z-40 flex border-t border-slate-200 bg-white lg:hidden">
        {ITENS.filter(({ id }) => PRINCIPAIS.includes(id)).map(({ id, nome, Icone }) => (
          <button key={id} onClick={() => ir(id)} className={`flex min-h-[56px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] ${tela === id && !novo ? "text-emerald-700" : "text-slate-500"}`}>
            <Icone size={20} />{nome}
          </button>
        ))}
        <button aria-label="Mais telas" aria-expanded={mais} onClick={() => setMais(!mais)} className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] ${!PRINCIPAIS.includes(tela) && !novo ? "text-emerald-700" : "text-slate-500"}`}><MoreHorizontal size={20} />Mais</button>
      </nav>
    </div>
  );
}




