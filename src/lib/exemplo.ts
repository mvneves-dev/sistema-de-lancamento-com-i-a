import { addDays } from "date-fns";
import { cols, lote } from "./colecoes";
import { em, gerar } from "./calendario";
import { iso } from "./datas";
import type { Dados } from "./useDados";
import type { Interessado, Novo, Peca } from "./tipos";

const NOMES = ["Ana", "Bruno", "Carla", "Diego", "Elaine", "Fábio", "Gisele", "Hugo", "Iara", "João", "Karina", "Lucas"];
const SOBRE = ["Silva", "Souza", "Lima", "Costa", "Rocha"];
const ORIGENS = ["instagram", "whatsapp", "anuncio", "indicacao"];
const CONSENT = "Aceito receber e-mails sobre este lançamento (dado de exemplo).";

export async function criarExemplo() {
  const hoje = iso(new Date());
  const I = iso(addDays(new Date(), -12));
  const l = await cols.lanc.criar({
    nome: "Workshop de Exemplo", slug: "workshop-de-exemplo", tipo: "evento",
    o_que_e: "Um workshop ao vivo para organizar o seu negócio em uma tarde.",
    para_quem: "donos de pequenos negócios", dor: "Você trabalha o dia todo e sente que o negócio não anda.",
    promessa: "Sair do workshop com um plano simples para a próxima semana.",
    preco_texto: "R$ 197", garantia: "7 dias para pedir o dinheiro de volta", link_compra: "https://exemplo.com.br/compra",
    provas: "Marina Alves: 'Saí com um plano claro.'", bonus: "Planilha de organização semanal",
    vagas_total: 100, data_inscricoes: I, data_evento: iso(em(hoje, -2, 19)), data_abertura: iso(em(hoje, -1, 8)),
    data_fechamento: iso(em(hoje, 5, 23)), modelo: "curto_14", canais: ["instagram", "email", "whatsapp_grupo"],
    meta_vendas: 10, meta_inscritos: 100, tom: "Próximo e direto", status: "no_ar", cor: "emerald", exemplo: true,
  });

  const { pecas, tarefas } = gerar(l, l.id);
  const extras: Novo<Peca>[] = Array.from({ length: 14 }, (_, n) => ({
    lancamento_id: l.id, fase: "Inscrições", tipo: n % 2 ? "story" : "post", canal: "instagram" as const,
    objetivo: "Conteúdo de apoio", quando: iso(em(hoje, n - 9, 15)), segmento: "todos",
    texto: `Dica ${n + 1} para organizar a semana do seu negócio. Salve para consultar depois.`, status: "rascunho" as const, versao: 1,
  }));
  const todas = [...pecas, ...extras].map((p, i) => {
    const passou = p.quando < hoje;
    const status = passou ? (p.canal === "email" ? "enviada" : "publicada") : i % 3 === 0 ? "rascunho" : "aprovada";
    return { ...p, status, exemplo: true, aprovada_em: status === "rascunho" ? undefined : p.quando } as Novo<Peca>;
  });
  todas.push({
    lancamento_id: l.id, fase: "Vendas", tipo: "post", canal: "instagram", objetivo: "Urgência (de propósito, para mostrar o fiscal)",
    quando: iso(em(hoje, 1, 10)), segmento: "todos", texto: "Últimas vagas para {nome}! Corre que acaba.", status: "rascunho", versao: 1, exemplo: true,
  });
  await lote(todas, (p) => cols.pecas.criar(p));
  await lote(tarefas.map((t, i) => ({ ...t, feita: i < 3, exemplo: true })), (t) => cols.tarefas.criar(t));

  const inter: Novo<Interessado>[] = Array.from({ length: 60 }, (_, i) => ({
    lancamento_id: l.id, nome: `${NOMES[i % 12]} ${SOBRE[i % 5]}`,
    email: `${NOMES[i % 12].toLowerCase()}${i}@example.com`, aceita_email: true, aceita_whatsapp: i % 3 === 0,
    texto_do_consentimento: CONSENT, origem: ORIGENS[i % 4], etapa: i < 6 ? "comprou" : i < 30 ? "presente" : "inscrito",
    inscrito_em: iso(em(I, Math.floor(i / 5), 10 + (i % 8))), exemplo: true,
  }));
  const criados: { id: string }[] = [];
  await lote(inter, async (x) => criados.push(await cols.inter.criar(x)));
  await lote(criados.slice(0, 6), (c) => cols.vendas.criar({ lancamento_id: l.id, interessado_id: c.id, valor: 197, origem: "checkout", exemplo: true }));
}

export async function apagarExemplo(d: Dados) {
  const donos = new Set([...d.lanc.filter(l => !l.exemplo).map(l => l.id), ...[...d.pecas, ...d.tarefas, ...d.inter, ...d.vendas].filter(x => !x.exemplo).map(x => x.lancamento_id)]);
  const interessadosUsados = new Set(d.vendas.filter(v => !v.exemplo).map(v => v.interessado_id));
  await cols.cfg.criar({ chave: "exemplo_apagado" });
  for (const l of d.lanc.filter(l => l.exemplo && donos.has(l.id))) await cols.lanc.atualizar(l.id, { exemplo: false });
  for (const i of d.inter.filter(i => i.exemplo && interessadosUsados.has(i.id))) await cols.inter.atualizar(i.id, { exemplo: false });
  const ids = new Set(d.lanc.filter((l) => l.exemplo && !donos.has(l.id)).map((l) => l.id));
  await lote(d.pecas.filter((x) => x.exemplo), (x) => cols.pecas.remover(x.id));
  await lote(d.tarefas.filter((x) => x.exemplo), (x) => cols.tarefas.remover(x.id));
  await lote(d.inter.filter((x) => x.exemplo && !interessadosUsados.has(x.id)), (x) => cols.inter.remover(x.id));
  await lote(d.vendas.filter((x) => x.exemplo), (x) => cols.vendas.remover(x.id));
  await lote([...ids], (id) => cols.lanc.remover(id));
}
