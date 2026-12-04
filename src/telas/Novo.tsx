import { addDays, format, startOfDay } from "date-fns";
import { useRef, useState } from "react";
import { criarLancamento } from "../lib/criacao";
import { Aviso, Barra, Botao, Cartao, Titulo, campo } from "../components/ui";
import { gerar } from "../lib/calendario";
import { cols, lote } from "../lib/colecoes";
import type { Lancamento, Modelo, Novo } from "../lib/tipos";

const PASSOS = ["O que", "Quando", "Onde", "Meta"];
const CANAIS = [["instagram", "Instagram"], ["email", "E-mail"], ["whatsapp_grupo", "Grupo de WhatsApp"], ["whatsapp_individual", "WhatsApp individual (API oficial)"], ["anuncio", "Anúncios"]];
const MODELOS: Record<Modelo, string> = { curto_14: "Curto de 14 dias", com_aulas_21: "Com aulas, 21 dias", evento_data_unica: "Evento de data única", lista_de_espera: "Lista de espera" };
const DIAS: Record<Modelo, number[]> = { curto_14: [2, 8, 9, 15], com_aulas_21: [2, 12, 16, 23], evento_data_unica: [2, 14, 14, 16], lista_de_espera: [2, 20, 30, 37] };
const dt = (n: number, h: number) => format(new Date(startOfDay(addDays(new Date(), n)).getTime() + h * 3600000), "yyyy-MM-dd'T'HH:mm");

const base = (): Novo<Lancamento> => ({
  nome: "", slug: "", tipo: "evento", o_que_e: "", para_quem: "", dor: "", promessa: "", preco_texto: "", garantia: "", link_compra: "",
  provas: "", bonus: "", data_inscricoes: dt(2, 9), data_evento: dt(8, 19), data_abertura: dt(9, 8), data_fechamento: dt(15, 23),
  modelo: "curto_14", canais: ["instagram", "email"], meta_vendas: 10, meta_inscritos: 300, tom: "Próximo e direto", status: "rascunho", cor: "emerald",
});

export default function NovoLancamento({ inicial, pronto, cancelar }: { inicial?: Lancamento; pronto: (id: string) => void; cancelar: () => void }) {
  const [f, setF] = useState<Novo<Lancamento>>(() => (inicial ? { ...base(), ...inicial, nome: inicial.nome + " (novo)", exemplo: false, status: "rascunho" } : base()));
  const [passo, setPasso] = useState(0);
  const [erros, setErros] = useState<string[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [conv, setConv] = useState("");
  const criacaoId = useRef(`${Date.now()}-${Math.random()}`);
  const set = <K extends keyof Novo<Lancamento>>(k: K, v: Novo<Lancamento>[K]) => setF((x) => ({ ...x, [k]: v }));
  const txt = (k: "nome" | "o_que_e" | "para_quem" | "dor" | "promessa" | "preco_texto" | "garantia" | "bonus" | "provas" | "link_compra", rotulo: string, longo = false) => (
    <label className="block text-sm">{rotulo}
      {longo ? <textarea className={`${campo} min-h-[70px]`} value={f[k]} onChange={(e) => set(k, e.target.value)} /> : <input className={campo} value={f[k]} onChange={(e) => set(k, e.target.value)} />}
    </label>
  );

  function validar(): string[] {
    const e: string[] = [];
    if (passo === 0) {
      if (!f.nome.trim()) e.push("Dê um nome ao lançamento.");
      if (!f.o_que_e.trim()) e.push("Explique o que você vai vender.");
      if (!f.preco_texto.trim()) e.push("Informe o preço (por exemplo R$ 197).");
    }
    if (passo === 1) {
      const hoje = startOfDay(new Date()).toISOString().slice(0, 10);
      const ds = [f.data_inscricoes, f.data_evento, f.data_abertura, f.data_fechamento].filter(Boolean) as string[];
      if (!f.data_inscricoes || !f.data_abertura || !f.data_fechamento) e.push("Preencha as datas de inscrições, abertura e fechamento.");
      else {
        if (ds.some((x) => x.slice(0, 10) < hoje)) e.push("Nenhuma data pode estar no passado.");
        if (f.data_fechamento <= f.data_abertura) e.push("O fechamento precisa ser depois da abertura.");
        if (f.data_evento && f.data_inscricoes >= f.data_evento) e.push("As inscrições precisam abrir antes do evento.");
      }
    }
    if (passo === 2 && !f.canais.length) e.push("Escolha pelo menos um canal.");
    return e;
  }
  function avancar() {
    const e = validar();
    setErros(e);
    if (!e.length) setPasso((p) => p + 1);
  }
  async function concluir() {
    setSalvando(true);
    try {
      const id = await criarLancamento(f, criacaoId.current);
      pronto(id);
    } catch {
      setErros(["Não consegui salvar. Tente de novo."]);
      setSalvando(false);
    }
  }

  const c = Number(conv.replace(",", "."));
  const taxas = c > 0 ? [c] : [1, 2, 3];

  return (
    <div className="mx-auto max-w-2xl p-4 lg:p-8">
      <Titulo sub={`Passo ${passo + 1} de 4 · ${PASSOS[passo]}`}>Novo lançamento</Titulo>
      <div className="mb-4"><Barra valor={passo + 1} total={4} /></div>
      <Cartao className="space-y-3">
        {passo === 0 && (
          <>
            {txt("nome", "Nome do lançamento")}
            <label className="block text-sm">Tipo<select className={campo} value={f.tipo} onChange={(e) => set("tipo", e.target.value)}><option value="produto_digital">Produto digital</option><option value="servico">Serviço</option><option value="evento">Evento</option><option value="turma">Turma</option></select></label>
            {txt("o_que_e", "O que é", true)}{txt("para_quem", "Para quem")}{txt("dor", "A dor que resolve", true)}
            {txt("promessa", "A promessa (o resultado, sem prometer ganho em dinheiro)", true)}
            {txt("preco_texto", "Preço (texto)")}{txt("garantia", "Garantia")}{txt("link_compra", "Link de compra")}{txt("bonus", "Bônus (opcional)")}
            {txt("provas", "Provas reais: depoimentos, números, casos (opcional)", true)}
            <Aviso cor="azul">Sem prova, tudo bem: o sistema não inventa depoimento nem número.</Aviso>
            <label className="block text-sm">Vagas totais (opcional, só aparece se preencher)<input type="number" min={1} className={campo} value={f.vagas_total ?? ""} onChange={(e) => set("vagas_total", e.target.value ? Number(e.target.value) : undefined)} /></label>
          </>
        )}
        {passo === 1 && (
          <>
            <label className="block text-sm">Modelo<select className={campo} value={f.modelo} onChange={(e) => { const m = e.target.value as Modelo; const n = DIAS[m]; setF((x) => ({ ...x, modelo: m, data_inscricoes: dt(n[0], 9), data_evento: dt(n[1], 19), data_abertura: dt(n[2], 8), data_fechamento: dt(n[3], 23) })); }}>{Object.entries(MODELOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <p className="text-xs text-slate-500">Ao escolher o modelo, sugerimos as datas. Ajuste como quiser.</p>
            {([["data_inscricoes", "Inscrições abrem"], ["data_evento", "Aula ou evento (opcional)"], ["data_abertura", "Vendas abrem"], ["data_fechamento", "Vendas fecham"]] as const).map(([k, r]) => (
              <label key={k} className="block text-sm">{r}<input type="datetime-local" className={campo} value={(f[k] as string | undefined) ?? ""} onChange={(e) => set(k, e.target.value)} /></label>
            ))}
          </>
        )}
        {passo === 2 && (
          <>
            <p className="text-sm text-slate-600">Onde você vai divulgar?</p>
            {CANAIS.map(([k, r]) => (
              <label key={k} className="flex min-h-[44px] items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5" checked={f.canais.includes(k)} onChange={(e) => set("canais", e.target.checked ? [...f.canais, k] : f.canais.filter((y) => y !== k))} />{r}</label>
            ))}
            <Aviso>O calendário traz peças para Instagram, e-mail e grupo de WhatsApp. WhatsApp individual e anúncios ficam anotados, mas sem envio neste ambiente.</Aviso>
          </>
        )}
        {passo === 3 && (
          <>
            <label className="block text-sm">Meta de vendas<input type="number" min={1} className={campo} value={f.meta_vendas} onChange={(e) => set("meta_vendas", Number(e.target.value))} /></label>
            <label className="block text-sm">Meta de inscritos<input type="number" min={1} className={campo} value={f.meta_inscritos} onChange={(e) => set("meta_inscritos", Number(e.target.value))} /></label>
            <label className="block text-sm">Conversão de um lançamento anterior, em % (opcional)<input className={campo} value={conv} onChange={(e) => setConv(e.target.value)} placeholder="ex: 2,5" /></label>
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <p className="mb-1 font-medium">Simulação, não promessa</p>
              {taxas.map((t) => <p key={t}>Se {String(t).replace(".", ",")}% dos inscritos comprarem, você precisa de cerca de {Math.ceil(f.meta_vendas / (t / 100))} inscritos.</p>)}
            </div>
            <Aviso cor="azul">Ao concluir, o sistema monta o calendário com peças em rascunho e tarefas, no máximo três por dia e nada no domingo de manhã. Você revisa e aprova cada uma.</Aviso>
          </>
        )}
        {erros.length > 0 && <div className="space-y-1">{erros.map((e) => <p key={e} className="text-sm text-red-600">{e}</p>)}</div>}
        <div className="flex justify-between gap-2 pt-2">
          <Botao tipo="neutro" onClick={passo === 0 ? cancelar : () => { setErros([]); setPasso(passo - 1); }}>{passo === 0 ? "Cancelar" : "Voltar"}</Botao>
          {passo < 3 ? <Botao onClick={avancar}>Continuar</Botao> : <Botao disabled={salvando} onClick={concluir}>{salvando ? "Montando o calendário..." : "Concluir e montar calendário"}</Botao>}
        </div>
      </Cartao>
    </div>
  );
}
