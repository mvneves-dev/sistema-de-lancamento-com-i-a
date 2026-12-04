import { useState } from "react";
import { Aviso, Botao, Cartao, Contagem, Selo, Titulo, campo } from "../components/ui";
import { cols } from "../lib/colecoes";
import { doLanc } from "../lib/calculos";
import { dmyHm, estado, preencher } from "../lib/datas";
import type { Dados } from "../lib/useDados";
import type { Lancamento } from "../lib/tipos";

const CORES: Record<string, string> = { emerald: "bg-emerald-600", sky: "bg-sky-600", violet: "bg-violet-600", rose: "bg-rose-600", slate: "bg-slate-800" };
const CONSENTIMENTO = "Uso o seu contato só para avisar sobre este lançamento. Você pode sair a qualquer momento.";

export default function Pagina({ d, l, recarregar }: { d: Dados; l: Lancamento; recarregar: () => void }) {
  const x = doLanc(l, d);
  const st = estado(l);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [zap, setZap] = useState("");
  const [okEmail, setOkEmail] = useState(false);
  const [okZap, setOkZap] = useState(false);
  const [erro, setErro] = useState("");
  const [feito, setFeito] = useState(false);

  const peca = x.pecas.find((p) => p.tipo === "pagina" && p.status === "aprovada");
  const linhas = peca ? preencher(peca.texto, l, x.vendas.length).split("\n") : [];
  const pega = (r: string) => linhas.find((s) => s.startsWith(r))?.replace(r, "").trim();
  const titulo = pega("Título:") ?? l.nome;
  const sub = pega("Subtítulo:") ?? l.promessa;
  const pontos = pega("O que você leva:")?.split(";").map((s) => s.trim()).filter(Boolean) ?? [];
  const vagas = l.vagas_total ? Math.max(0, l.vagas_total - x.vendas.length) : null;
  const cor = CORES[l.cor] ?? CORES.emerald;
  const ROTULO = { inscricoes: ["Inscrições abertas", "verde"], vendas: ["Vendas abertas", "azul"], encerrada: ["Encerrada: lista de espera", "cinza"] }[st];

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !/^\S+@\S+\.\S+$/.test(email)) return setErro("Preencha o nome e um e-mail válido.");
    if (!okEmail && !okZap) return setErro("Marque pelo menos uma forma de contato.");
    if (okZap && !zap.trim()) return setErro("Informe o WhatsApp ou desmarque a caixa.");
    if (x.inter.some((i) => i.email.toLowerCase() === email.toLowerCase())) return setErro("Este e-mail já está na lista.");
    await cols.inter.criar({
      lancamento_id: l.id, nome: nome.trim(), email: email.trim(), whatsapp: zap, aceita_email: okEmail, aceita_whatsapp: okZap,
      texto_do_consentimento: `${CONSENTIMENTO} | E-mail: ${okEmail ? "sim" : "não"} | WhatsApp: ${okZap ? "sim" : "não"}`,
      origem: "pagina", etapa: "inscrito", inscrito_em: new Date().toISOString().slice(0, 19),
    });
    setErro(""); setFeito(true); setNome(""); setEmail(""); setZap(""); recarregar();
  }

  return (
    <div className="p-4 lg:p-8">
      <Titulo sub="Prévia da página de inscrição. A hospedagem pública não existe neste ambiente: use esta prévia para testar e copiar os textos.">Página</Titulo>
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <Cartao className="overflow-hidden p-0">
          <div className={`${cor} px-6 py-10 text-center text-white`}>
            <Selo cor={ROTULO[1]}>{ROTULO[0]}</Selo>
            <h2 className="mx-auto mt-3 max-w-xl text-2xl font-bold lg:text-3xl">{titulo}</h2>
            <p className="mx-auto mt-2 max-w-xl text-white/90">{sub}</p>
            {l.data_evento && st === "inscricoes" && <p className="mt-4 text-sm">{dmyHm(l.data_evento)} · <b><Contagem iso={l.data_evento} /></b></p>}
            {st === "vendas" && <p className="mt-4 text-sm">Vendas até {dmyHm(l.data_fechamento)}{vagas !== null ? ` · restam ${vagas} vagas` : ""}</p>}
          </div>
          <div className="space-y-4 p-6">
            {pontos.length > 0 && <ul className="list-disc space-y-1 pl-5 text-sm">{pontos.map((p) => <li key={p}>{p}</li>)}</ul>}
            {st === "vendas" && <a href={l.link_compra} className={`${cor} flex min-h-[48px] items-center justify-center rounded-lg font-semibold text-white`}>Quero entrar · {l.preco_texto}</a>}
            {st === "encerrada" && <p className="rounded-lg bg-slate-100 p-3 text-sm">Inscrições encerradas. Entre na lista de espera e avisamos da próxima.</p>}
            {feito ? <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Pronto, você está na lista.</p> : (
              <form onSubmit={enviar} className="space-y-3">
                <h3 className="font-semibold">{st === "encerrada" ? "Entrar na lista de espera" : "Entrar na lista"}</h3>
                <input className={campo} placeholder="Seu nome" value={nome} onChange={(e) => setNome(e.target.value)} />
                <input className={campo} placeholder="Seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
                <input className={campo} placeholder="WhatsApp com DDD (opcional)" value={zap} onChange={(e) => setZap(e.target.value)} />
                <p className="text-xs text-slate-500">{CONSENTIMENTO}</p>
                <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={okEmail} onChange={(e) => setOkEmail(e.target.checked)} />Aceito receber e-mails</label>
                <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={okZap} onChange={(e) => setOkZap(e.target.checked)} />Aceito receber mensagens no WhatsApp</label>
                {erro && <p className="text-sm text-red-600">{erro}</p>}
                <Botao submit className="w-full">Entrar</Botao>
              </form>
            )}
          </div>
        </Cartao>
        <div className="space-y-3">
          <Cartao className="space-y-2 text-sm">
            <h3 className="font-semibold">Regras desta página</h3>
            <p>Contagem regressiva só aparece porque a data do evento está cadastrada.</p>
            <p>O botão de compra só existe entre a abertura e o fechamento das vendas.</p>
            <p>Vagas só aparecem se o total estiver no cadastro.</p>
          </Cartao>
          {!peca && <Aviso>Sem texto aprovado: a página usa o nome e a promessa do cadastro. Aprove a peça "Texto da página de inscrição" em Peças.</Aviso>}
          <Aviso cor="azul">Cada cadastro feito aqui entra na lista de Interessados com data e texto do consentimento.</Aviso>
        </div>
      </div>
    </div>
  );
}
