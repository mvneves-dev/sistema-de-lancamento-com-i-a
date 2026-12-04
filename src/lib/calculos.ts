import { parseISO } from "date-fns";
import type { Dados } from "./useDados";
import type { Lancamento } from "./tipos";
import { estado } from "./datas";

export function doLanc(l: Lancamento, d: Dados) {
  const pecas = d.pecas.filter((p) => p.lancamento_id === l.id && p.status !== "cancelada");
  const inter = d.inter.filter((i) => i.lancamento_id === l.id);
  const vendas = d.vendas.filter((v) => v.lancamento_id === l.id);
  const tarefas = d.tarefas.filter((t) => t.lancamento_id === l.id);
  const feitas = pecas.filter((p) => p.status === "enviada" || p.status === "publicada").length;
  const faturamento = vendas.reduce((s, v) => s + v.valor, 0);
  const pct = pecas.length ? Math.round((feitas / pecas.length) * 100) : 0;
  const conversao = inter.length ? (vendas.length / inter.length) * 100 : 0;
  return { pecas, inter, vendas, tarefas, feitas, faturamento, pct, conversao };
}

export function listaFalta(l: Lancamento, d: Dados): string[] {
  const x = doLanc(l, d);
  const f: string[] = [];
  const sem = x.pecas.filter((p) => p.status === "rascunho" || p.status === "a_escrever").length;
  if (sem) f.push(`${sem} peça(s) sem aprovação`);
  const ab = x.tarefas.filter((t) => !t.feita).length;
  if (ab) f.push(`${ab} tarefa(s) aberta(s)`);
  f.push("Envio de e-mail: este sistema não envia sozinho, envie pela sua ferramenta de e-mail");
  f.push("Checkout não ligado: registre as vendas à mão na tela Interessados");
  if (!x.pecas.some((p) => p.tipo === "pagina" && p.status === "aprovada")) f.push("Página sem texto aprovado");
  return f;
}

export const jaPassou = (s: string) => parseISO(s) < new Date();
export const encerrado = (l: Lancamento) => estado(l) === "encerrada";
