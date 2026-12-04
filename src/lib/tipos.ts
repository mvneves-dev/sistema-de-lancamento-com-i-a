export type Base = { id: string; criado_em: string; atualizado_em: string };
export type Novo<T> = Omit<T, keyof Base>;

export type Modelo = "curto_14" | "com_aulas_21" | "evento_data_unica" | "lista_de_espera";

export type Lancamento = Base & {
  criacao_id?: string;
  calendario_pronto?: boolean;
  nome: string;
  slug: string;
  tipo: string;
  o_que_e: string;
  para_quem: string;
  dor: string;
  promessa: string;
  preco_texto: string;
  garantia: string;
  link_compra: string;
  provas: string;
  bonus: string;
  vagas_total?: number;
  data_inscricoes: string;
  data_evento?: string;
  data_abertura: string;
  data_fechamento: string;
  modelo: Modelo;
  canais: string[];
  meta_vendas: number;
  meta_inscritos: number;
  tom: string;
  status: "rascunho" | "no_ar" | "encerrado";
  cor: string;
  exemplo?: boolean;
};

export type PecaStatus = "a_escrever" | "rascunho" | "aprovada" | "enviada" | "publicada" | "cancelada";

export type Peca = Base & {
  chave_origem?: string;
  lancamento_id: string;
  fase: string;
  tipo: string;
  canal: "email" | "instagram" | "whatsapp_grupo" | "pagina";
  objetivo: string;
  quando: string;
  segmento: string;
  assunto?: string;
  texto: string;
  status: PecaStatus;
  aprovada_em?: string;
  versao: number;
  exemplo?: boolean;
};

export type Tarefa = Base & {
  chave_origem?: string;
  lancamento_id: string;
  data: string;
  descricao: string;
  feita: boolean;
  exemplo?: boolean;
};

export type Interessado = Base & {
  lancamento_id: string;
  nome: string;
  email: string;
  whatsapp?: string;
  aceita_email: boolean;
  aceita_whatsapp: boolean;
  texto_do_consentimento: string;
  origem: string;
  utm_campaign?: string;
  etapa: "inscrito" | "presente" | "comprou" | "saiu";
  inscrito_em: string;
  exemplo?: boolean;
};

export type Venda = Base & {
  lancamento_id: string;
  interessado_id?: string;
  valor: number;
  origem: "checkout" | "manual";
  exemplo?: boolean;
};

export type Cfg = Base & { chave: string };
export type Log = Base & { acao: string; peca_id?: string; detalhe?: string };
