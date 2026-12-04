import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { Aviso, Botao, Cartao, campo, copiar } from "../components/ui";
import { cols } from "../lib/colecoes";
import { fiscal } from "../lib/fiscal";
import { preencher } from "../lib/datas";
import { reescreverPeca } from "../lib/ia";
import type { Lancamento, Peca } from "../lib/tipos";

export default function EditorPeca({ peca, l, vendidas, recarregar }: { peca: Peca; l: Lancamento; vendidas: number; recarregar: () => void }) {
  const [assunto, setAssunto] = useState(peca.assunto ?? "");
  const [texto, setTexto] = useState(peca.texto);
  const [quando, setQuando] = useState(peca.quando.slice(0, 16));
  const [confirmou, setConfirmou] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setAssunto(peca.assunto ?? ""); setTexto(peca.texto); setQuando(peca.quando.slice(0, 16)); setConfirmou(false); setMsg("");
  }, [peca.id, peca.texto, peca.assunto, peca.quando, peca.status]);

  const travada = peca.status === "enviada" || peca.status === "publicada";
  const alertas = fiscal({ texto, assunto, quando }, l);
  if (peca.canal === "email" && !assunto.trim()) alertas.push({ nivel: "bloqueia", msg: "Escreva o assunto antes de aprovar." });
  const bloqueio = alertas.some((a) => a.nivel === "bloqueia");
  const precisaConfirmar = alertas.length > 0 && !bloqueio;
  const mudou = texto !== peca.texto || assunto !== (peca.assunto ?? "") || quando !== peca.quando.slice(0, 16);

  async function executar(acao: () => Promise<void>) {
    if (salvando) return;
    setSalvando(true); setErro(""); setMsg("");
    try { await acao(); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível concluir a ação. Suas alterações continuam aqui."); }
    finally { setSalvando(false); }
  }
  async function salvar() {
    const volta = peca.status === "aprovada" && (texto !== peca.texto || assunto !== (peca.assunto ?? "") || quando !== peca.quando.slice(0, 16));
    await cols.pecas.atualizar(peca.id, { texto, assunto, quando: quando + ":00", versao: peca.versao + 1, ...(volta ? { status: "rascunho" as const, aprovada_em: undefined } : {}) });
    setMsg(volta ? "Salvo. Como o conteÃºdo ou a data mudou, a peÃ§a voltou para rascunho." : "Salvo.");
    recarregar();
  }
  async function aprovar() {
    await cols.pecas.atualizar(peca.id, { texto, assunto, quando: quando + ":00", status: "aprovada", aprovada_em: new Date().toISOString(), versao: peca.versao + 1 });
    await cols.logs.criar({ acao: "aprovada", peca_id: peca.id, detalhe: `${alertas.length} alerta(s) do fiscal` });
    setMsg("PeÃ§a aprovada.");
    recarregar();
  }
  async function marcar() {
    await cols.pecas.atualizar(peca.id, { status: peca.canal === "email" ? "enviada" : "publicada" });
    await cols.logs.criar({ acao: "marcada_como_feita", peca_id: peca.id });
    recarregar();
  }

  const previa = preencher(texto, l, vendidas).replace("{nome_contato}", "Maria");

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Cartao className="space-y-3">
        <div className="text-sm text-slate-500">{peca.objetivo} Â· versÃ£o {peca.versao}</div>
        {peca.canal === "email" && (
          <label className="block text-sm">Assunto<input className={campo} value={assunto} disabled={travada} onChange={(e) => setAssunto(e.target.value)} /></label>
        )}
        <label className="block text-sm">Texto<textarea className={`${campo} min-h-[220px]`} value={texto} disabled={travada} onChange={(e) => setTexto(e.target.value)} /></label>
        <label className="block text-sm">Quando<input type="datetime-local" className={campo} value={quando} disabled={travada} onChange={(e) => setQuando(e.target.value)} /></label>
        <p className="text-xs text-slate-500">Use etiquetas como {"{nome}, {preco}, {data_evento}, {data_fechamento}, {link_compra}"}: elas se atualizam sozinhas se a data mudar.</p>
        <Aviso cor="azul">A reescrita usa o modelo configurado em Ajustes. O texto continua em revisão até você salvar e aprovar no fiscal da verdade.</Aviso>
        <div className="flex flex-wrap gap-2"><Botao tipo="neutro" disabled={travada || salvando} onClick={() => executar(async () => {
          const nova = await reescreverPeca(l, peca, texto, assunto); setTexto(nova.texto); setAssunto(nova.assunto); setConfirmou(false);
        })}>Reescrever com IA</Botao></div>
      </Cartao>
      <div className="space-y-4">
        <Cartao>
          <h3 className="mb-2 font-semibold">Fiscal da verdade</h3>
          {!alertas.length ? <p className="text-sm text-emerald-700">Nenhum alerta. Pode aprovar.</p> : (
            <ul className="space-y-2">
              {alertas.map((a, i) => <li key={i}><Aviso cor={a.nivel === "bloqueia" ? "vermelho" : "amarelo"}>{a.nivel === "bloqueia" ? "Bloqueia a aprovaÃ§Ã£o: " : "Confira: "}{a.msg}</Aviso></li>)}
            </ul>
          )}
          {precisaConfirmar && !travada && (
            <label className="mt-3 flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={confirmou} onChange={(e) => setConfirmou(e.target.checked)} />Li os avisos e confirmo que estÃ¡ certo</label>
          )}
        </Cartao>
        <Cartao>
          <h3 className="mb-2 font-semibold">PrÃ©via</h3>
          <div className={peca.canal === "email" ? "rounded-lg border bg-white p-4 text-sm" : "mx-auto max-w-xs rounded-2xl border-4 border-slate-800 bg-slate-50 p-4 text-sm"}>
            {peca.canal === "email" && <p className="mb-2 border-b pb-2 font-semibold">{preencher(assunto, l, vendidas)}</p>}
            <p className="whitespace-pre-wrap">{previa}</p>
          </div>
        </Cartao>
        <div className="flex flex-wrap gap-2">
          {!travada && <Botao tipo="neutro" disabled={!mudou || salvando} onClick={() => executar(salvar)}>Salvar</Botao>}
          {!travada && peca.status !== "aprovada" && <Botao disabled={salvando || bloqueio || (precisaConfirmar && !confirmou)} onClick={() => executar(aprovar)}><Check size={16} />Aprovar</Botao>}
          {peca.status === "aprovada" && !mudou && (
            <>
              <Botao tipo="neutro" onClick={async () => setMsg((await copiar(previa)) ? "Texto copiado." : "NÃ£o consegui copiar.")}><Copy size={16} />Copiar texto</Botao>
              <Botao disabled={salvando} onClick={() => executar(marcar)}>{peca.canal === "email" ? "Marcar como enviada" : "Marcar como publicada"}</Botao>
            </>
          )}
        </div>
        {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
      </div>
    </div>
  );
}

