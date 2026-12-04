import { format, addDays, parseISO } from "date-fns";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Aviso, Botao, Cartao, Selo, Titulo, Vazio, copiar } from "../components/ui";
import { cols } from "../lib/colecoes";
import { doLanc } from "../lib/calculos";
import { hm, preencher } from "../lib/datas";
import type { Dados } from "../lib/useDados";
import type { Lancamento, Peca } from "../lib/tipos";


type Props = { d: Dados; l: Lancamento; recarregar: () => void; abrirPeca: (id: string) => void; abrirAjustes: () => void };

export default function Hoje({ d, l, recarregar, abrirPeca, abrirAjustes }: Props) {
  const [periodo, setPeriodo] = useState("hoje");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");
  const x = doLanc(l, d);
  const hoje = format(new Date(), "yyyy-MM-dd");
  const amanha = format(addDays(new Date(), 1), "yyyy-MM-dd");
  const limite = format(addDays(new Date(), 6), "yyyy-MM-dd");
  const atrasadas = x.pecas.filter((p) => p.quando.slice(0, 10) < hoje && !["enviada", "publicada", "cancelada"].includes(p.status));
  const pecasHoje = (periodo === "atrasadas" ? atrasadas : x.pecas.filter((p) => periodo === "hoje" ? p.quando.startsWith(hoje) : p.quando.slice(0, 10) >= hoje && p.quando.slice(0, 10) <= limite)).sort((a, b) => a.quando.localeCompare(b.quando));
  const tarefasHoje = x.tarefas.filter((t) => periodo === "hoje" ? t.data.startsWith(hoje) : periodo === "atrasadas" ? !t.feita && t.data.slice(0, 10) < hoje : t.data.slice(0, 10) >= hoje && t.data.slice(0, 10) <= limite);
  const vespera = x.pecas.filter((p) => p.quando.startsWith(amanha) && (p.status === "rascunho" || p.status === "a_escrever"));

  async function executar(id: string, acao: () => Promise<void>) {
    if (ocupado) return;
    setOcupado(id); setErro("");
    try { await acao(); recarregar(); }
    catch { setErro("NÃ£o foi possÃ­vel registrar a aÃ§Ã£o. Tente novamente."); }
    finally { setOcupado(null); }
  }
  async function marcar(p: Peca) {
    await executar(p.id, async () => {
      await cols.pecas.atualizar(p.id, { status: p.canal === "email" ? "enviada" : "publicada" });
      await cols.logs.criar({ acao: "marcada_como_feita", peca_id: p.id });
    });
  }
  async function copy(p: Peca) {
    const t = (p.assunto ? p.assunto + "\n\n" : "") + preencher(p.texto, l, x.vendas.length);
    setOk((await copiar(t)) ? p.id : "");
  }
  async function alternar(id: string, feita: boolean) {
    await executar(id, async () => { await cols.tarefas.atualizar(id, { feita: !feita }); });
  }

  return (
    <div className="p-4 lg:p-8">
      <Titulo sub={`OperaÃ§Ã£o de ${l.nome}: texto, aprovaÃ§Ã£o e publicaÃ§Ã£o no mesmo lugar.`}>Mesa de lanÃ§amento</Titulo>
      <div className="mb-4 flex flex-wrap gap-2 border-y border-slate-200 py-3">
        {[{ id: "hoje", nome: "Hoje" }, { id: "atrasadas", nome: `PendÃªncias anteriores (${atrasadas.length})` }, { id: "semana", nome: "PrÃ³ximos 7 dias" }].map((p) => <button key={p.id} aria-pressed={periodo === p.id} onClick={() => setPeriodo(p.id)} className={`min-h-11 rounded-lg px-4 text-sm font-medium ${periodo === p.id ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100"}`}>{p.nome}</button>)}
      </div>
      <Aviso cor="azul">Este sistema nÃ£o envia nada sozinho. Na hora marcada, copie o texto e publique ou envie pela sua ferramenta, depois toque em marcar como feita.</Aviso>
      {erro && <p role="alert" className="mt-3 text-sm text-red-700">{erro}</p>}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Cartao>
          <h2 className="mb-3 font-semibold">{periodo === "hoje" ? "PeÃ§as de hoje" : periodo === "atrasadas" ? "PeÃ§as com data passada" : "Agenda da semana"}</h2>
          {!pecasHoje.length && <Vazio titulo="Nenhuma peÃ§a neste perÃ­odo" texto="Mude o perÃ­odo ou abra o CalendÃ¡rio para organizar a prÃ³xima aÃ§Ã£o." />}
          <ul className="space-y-3">
            {pecasHoje.map((p) => {
              const feita = p.status === "enviada" || p.status === "publicada";
              return (
                <li key={p.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
                    <b>{periodo !== "hoje" && `${format(parseISO(p.quando), "dd/MM")} Â· `}{hm(p.quando)}</b><span>{p.objetivo}</span>
                    <Selo cor={feita ? "verde" : p.status === "aprovada" ? "azul" : "amarelo"}>{feita ? "Feita" : p.status === "aprovada" ? "Aprovada" : "Precisa aprovar"}</Selo>
                  </div>
                  <p className="mb-2 line-clamp-2 text-sm text-slate-500">{p.texto}</p>
                  <div className="flex flex-wrap gap-2">
                    {p.status === "aprovada" && (
                      <>
                        <Botao tipo="neutro" onClick={() => copy(p)}><Copy size={16} />{ok === p.id ? "Copiado" : "Copiar texto"}</Botao>
                        <Botao disabled={!!ocupado} onClick={() => marcar(p)}><Check size={16} />{p.canal === "email" ? "Marcar como enviada" : "Marcar como publicada"}</Botao>
                      </>
                    )}
                    {(p.status === "rascunho" || p.status === "a_escrever") && <Botao onClick={() => abrirPeca(p.id)}>Revisar e aprovar</Botao>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Cartao>
        <div className="space-y-4">
          <section className="border-b border-slate-200 pb-4">
            <h2 className="font-semibold">Antes de abrir as inscriÃ§Ãµes</h2>
            <ul className="mt-2 divide-y divide-slate-200 text-sm">
              {[
                ["Link de compra cadastrado", /^https:\/\//.test(l.link_compra || "")],
                ["PÃ¡gina com texto aprovado", x.pecas.some((p) => p.canal === "pagina" && ["aprovada", "publicada"].includes(p.status))],
                ["PeÃ§as de amanhÃ£ aprovadas", x.pecas.some((p) => p.quando.startsWith(amanha)) && vespera.length === 0],
              ].map(([nome, pronto]) => <li key={String(nome)} className="flex items-center justify-between gap-3 py-3"><span>{nome}</span><b className={pronto ? "text-emerald-800" : "text-slate-600"}>{pronto ? "Conferido" : "Revisar"}</b></li>)}
            </ul>
            <p className="mt-2 text-xs text-slate-500">A conferÃªncia verifica o cadastro e as aprovaÃ§Ãµes. Teste a pÃ¡gina e o pagamento na sua ferramenta antes de divulgar.</p>
          </section>
          <Cartao>
            <h2 className="mb-3 font-semibold">{periodo === "hoje" ? "Tarefas de hoje" : periodo === "atrasadas" ? "Tarefas atrasadas" : "Tarefas da semana"}</h2>
            {!tarefasHoje.length && <p className="text-sm text-slate-500">Nenhuma tarefa neste perÃ­odo.</p>}
            {tarefasHoje.map((t) => (
              <label key={t.id} className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm">
                <input type="checkbox" className="h-5 w-5" disabled={!!ocupado} checked={t.feita} onChange={() => alternar(t.id, t.feita)} />
                <span className={t.feita ? "text-slate-400 line-through" : ""}>{t.descricao}</span>
              </label>
            ))}
          </Cartao>
          <Cartao>
            <h2 className="mb-3 font-semibold">Alerta da vÃ©spera</h2>
            {!vespera.length ? (
              <p className="text-sm text-slate-500">Nenhuma peÃ§a de amanhÃ£ aguardando aprovaÃ§Ã£o.</p>
            ) : (
              <ul className="space-y-2">
                {vespera.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                    <span>{hm(p.quando)} Â· {p.objetivo}</span>
                    <Botao tipo="neutro" onClick={() => abrirPeca(p.id)}>Revisar</Botao>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </div>
      </div>
      <section className="mt-6 border-t border-slate-200 pt-5"><h2 className="font-semibold">Distribuição de e-mails</h2><p className="mt-2 text-sm text-slate-600">Este sistema prepara, revisa e aprova as peças, mas não envia campanhas nem processa descadastros por um provedor. Use sua plataforma de e-mail para enviar as peças aprovadas e registrar os resultados manualmente.</p><button className="mt-2 min-h-11 text-sm font-medium text-emerald-800 underline" onClick={abrirAjustes}>Configurar IA para reescrita de peças</button></section>
    </div>
  );
}


