import { db } from "../nucleo";
import type { Base, Lancamento, Peca, Tarefa, Interessado, Venda, Cfg, Log } from "./tipos";

function colecao<T extends Base>(nome: string) {
  const c = db.colecao<T>(nome);
  return { ...c, atualizar: (id: string, dados: Partial<T>) => c.atualizar(id, { ...dados, exemplo: false }) };
}

export const cols = {
  lanc: colecao<Lancamento>("lancamentos"),
  pecas: colecao<Peca>("pecas"),
  tarefas: colecao<Tarefa>("tarefas"),
  inter: colecao<Interessado>("interessados"),
  vendas: colecao<Venda>("vendas"),
  cfg: db.colecao<Cfg>("configuracoes"),
  logs: db.colecao<Log>("logs"),
};

export async function lote<T>(itens: T[], fn: (x: T) => Promise<unknown>, tam = 10) {
  for (let i = 0; i < itens.length; i += tam) {
    await Promise.all(itens.slice(i, i + tam).map(fn));
  }
}

