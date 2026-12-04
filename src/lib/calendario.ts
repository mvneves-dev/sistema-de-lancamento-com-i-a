import { addDays, format, parseISO, startOfDay } from "date-fns";
import { iso } from "./datas";
import type { Lancamento, Novo, Peca, Tarefa } from "./tipos";

export const FASES = ["Aquecimento", "Inscrições", "Conteúdo", "Vendas", "Depois"] as const;
export const COR_FASE: Record<string, string> = {
  Aquecimento: "bg-amber-400",
  Inscrições: "bg-sky-500",
  Conteúdo: "bg-violet-500",
  Vendas: "bg-emerald-500",
  Depois: "bg-slate-400",
};

type DatasL = Pick<Lancamento, "data_inscricoes" | "data_evento" | "data_abertura" | "data_fechamento">;

export function faseDe(l: DatasL, d: Date): string {
  const I = parseISO(l.data_inscricoes);
  const E = startOfDay(parseISO(l.data_evento ?? l.data_abertura));
  const A = parseISO(l.data_abertura);
  const F = parseISO(l.data_fechamento);
  if (d > F) return "Depois";
  if (d >= A) return "Vendas";
  if (d >= E) return "Conteúdo";
  if (d >= startOfDay(I)) return "Inscrições";
  return "Aquecimento";
}

export function em(base: string, off: number, h: number, m = 0) {
  const d = addDays(parseISO(base), off);
  d.setHours(h, m, 0, 0);
  return d;
}

type Item = { d: Date; tipo: string; canal: Peca["canal"]; objetivo: string; segmento: string; assunto?: string; texto: string };

export function gerar(l: Novo<Lancamento> | Lancamento, lancId: string): { pecas: Novo<Peca>[]; tarefas: Novo<Tarefa>[] } {
  const I = l.data_inscricoes, A = l.data_abertura, F = l.data_fechamento;
  const E = l.data_evento ?? l.data_abertura;
  const P = (d: Date, tipo: string, canal: Peca["canal"], objetivo: string, segmento: string, texto: string, assunto?: string): Item =>
    ({ d, tipo, canal, objetivo, segmento, texto, assunto });
  const rod = "\n\nSe não quiser mais receber, use o link de descadastro no rodapé.";

  const itens: Item[] = [
    P(em(I, -6, 12), "post", "instagram", "Aquecer falando da dor", "todos", `${l.dor}\n\nSe isso é a sua realidade, vem coisa boa por aí. Em breve: {nome}.`),
    P(em(I, -4, 19), "story", "instagram", "Aquecer", "todos", `Tela 1: você já passou por isso? ${l.dor}\nTela 2: existe um caminho mais simples.\nTela 3: {nome} vai mostrar como.\nTela 4: fique de olho, as inscrições abrem em breve.`),
    P(em(I, -2, 18), "roteiro_video", "instagram", "Mostrar a promessa", "todos", `Abertura: fale da dor de quem é ${l.para_quem}.\nPonto: ${l.promessa}\nChamada: entre na lista pelo link da bio.`),
    P(em(I, 0, 9), "pagina", "pagina", "Texto da página de inscrição", "todos", `Título: ${l.nome}\nSubtítulo: ${l.promessa}\nO que você leva: clareza do primeiro passo; um plano simples; respostas para as suas dúvidas.\nChamada: garanta o seu lugar na lista.`),
    P(em(I, 0, 10), "email", "email", "Boas-vindas aos inscritos", "todos", `Oi, {nome_contato}! Você está na lista de {nome}.\n\nA data é {data_evento}. Vou te lembrar por aqui.${rod}`, "Você está dentro"),
    P(em(I, 0, 12), "post", "instagram", "Abrir as inscrições", "todos", `As inscrições para {nome} estão abertas.\n\n${l.o_que_e}\n\nLink na bio.`),
    P(em(I, 1, 19), "whatsapp_grupo", "whatsapp_grupo", "Chamar para o grupo", "todos", `Pessoal, {nome} acontece em {data_evento}. Chama quem precisa disso!`),
    P(em(E, -1, 18), "email", "email", "Lembrete de véspera", "inscritos_sem_presenca", `Amanhã é o dia. {nome} começa em {data_evento}.\n\nEntre por aqui: {link_aula}${rod}`, "É amanhã"),
    P(em(E, 0, 8), "post", "instagram", "Lembrar no dia", "todos", `Hoje tem {nome}. Salve o link e esteja lá.`),
    P(new Date(parseISO(E).getTime() - 3600000), "email", "email", "Lembrete de uma hora antes", "inscritos_sem_presenca", `Começa em uma hora. Entre aqui: {link_aula}${rod}`, "Começa em uma hora"),
    P(em(E, 0, 7), "roteiro_aula", "pagina", "Roteiro da aula ou evento", "todos", `Abertura: boas-vindas e o combinado.\nConteúdo parte 1: o problema.\nConteúdo parte 2: o caminho.\nConteúdo parte 3: o primeiro passo.\nPassagem para a oferta: apresente {nome} por {preco}.\nPerguntas: abra para dúvidas.`),
    P(em(A, 0, 8), "email", "email", "Abrir as vendas", "nao_compradores", `As vendas de {nome} estão abertas até {data_fechamento}.\n\n${l.promessa}\n\nGarantia: ${l.garantia}\n\nQuero entrar: {link_compra}${rod}`, "Abriu: {nome}"),
    P(em(A, 0, 9), "post", "instagram", "Abrir as vendas", "todos", `Abriu: {nome}. ${l.promessa}\n\nLink na bio. Vendas até {data_fechamento}.`),
    P(em(A, 0, 10), "whatsapp_grupo", "whatsapp_grupo", "Avisar no grupo", "todos", `Abriram as vendas de {nome}. Link: {link_compra}`),
    P(em(A, 1, 12), "resposta_objecao", "email", "Quebrar objeções", "nao_compradores", `Tem dúvida se funciona para você? Respondo com calma: ${l.garantia}\n\nVeja tudo: {link_compra}${rod}`, "Ficou alguma dúvida?"),
    P(em(F, -1, 18), "email", "email", "Aviso de fechamento", "nao_compradores", `As vendas de {nome} fecham em {data_fechamento}.\n\nGaranta o seu lugar: {link_compra}${rod}`, "Fecha amanhã"),
    P(em(F, 0, 8), "email", "email", "Último dia", "nao_compradores", `Hoje é o último dia de {nome}. Depois disso, só lista de espera.\n\n{link_compra}${rod}`, "Último dia"),
    P(em(F, 1, 10), "email", "email", "Depois do fechamento", "todos", `As vendas de {nome} foram encerradas. Se quiser ser avisado da próxima, fique na lista de espera.${rod}`, "Encerrado, e agora?"),
  ];

  itens.sort((a, b) => +a.d - +b.d);
  const cont: Record<string, number> = {};
  for (const it of itens) {
    for (;;) {
      if (it.d.getDay() === 0 && it.d.getHours() < 12) it.d.setHours(16, 0, 0, 0);
      const k = format(it.d, "yyyy-MM-dd");
      if ((cont[k] ?? 0) < 3) { cont[k] = (cont[k] ?? 0) + 1; break; }
      it.d = addDays(it.d, 1);
    }
  }

  const pecas: Novo<Peca>[] = itens.map((it) => ({
    lancamento_id: lancId, fase: faseDe(l, it.d), tipo: it.tipo, canal: it.canal, objetivo: it.objetivo,
    quando: iso(it.d), segmento: it.segmento, assunto: it.assunto, texto: it.texto, status: "rascunho", versao: 1,
  }));
  const T = (d: Date, descricao: string): Novo<Tarefa> => ({ lancamento_id: lancId, data: iso(d), descricao, feita: false });
  const tarefas = [
    T(em(I, -5, 9), "Gravar o vídeo de aquecimento"),
    T(em(E, -2, 9), "Preparar a aula ou o evento"),
    T(em(A, -2, 9), "Testar o checkout de ponta a ponta"),
    T(em(F, 0, 9), "Fechar a oferta também no checkout"),
  ];
  return { pecas, tarefas };
}
