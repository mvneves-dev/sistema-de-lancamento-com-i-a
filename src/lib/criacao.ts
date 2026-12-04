import { cols } from "./colecoes";
import { gerar } from "./calendario";
import type { Lancamento, Novo } from "./tipos";

export async function criarLancamento(f: Novo<Lancamento>, criacaoId: string) {
  let l = (await cols.lanc.listar()).find(l => l.criacao_id === criacaoId);
  if (!l) {
    const { id, criado_em, atualizado_em, ...dados } = f as Lancamento;
    const slug = f.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    l = await cols.lanc.criar({ ...dados, slug, status: "rascunho", exemplo: false, criacao_id: criacaoId, calendario_pronto: false, data_evento: f.data_evento || undefined });
  }
  const { pecas, tarefas } = gerar(l, l.id);
  const [ps, ts] = await Promise.all([cols.pecas.listar(), cols.tarefas.listar()]);
  for (const [i, p] of pecas.entries()) if (!ps.some(x => x.lancamento_id === l.id && x.chave_origem === String(i))) await cols.pecas.criar({ ...p, chave_origem: String(i) });
  for (const [i, t] of tarefas.entries()) if (!ts.some(x => x.lancamento_id === l.id && x.chave_origem === String(i))) await cols.tarefas.criar({ ...t, chave_origem: String(i) });
  await cols.lanc.atualizar(l.id, { status: "no_ar", calendario_pronto: true });
  return l.id;
}
