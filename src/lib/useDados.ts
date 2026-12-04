import { useCallback, useEffect, useState } from "react";
import { cols } from "./colecoes";
import { db } from "../nucleo";
import { criarExemplo } from "./exemplo";
import type { Interessado, Lancamento, Peca, Tarefa, Venda } from "./tipos";

export type Dados = { lanc: Lancamento[]; pecas: Peca[]; tarefas: Tarefa[]; inter: Interessado[]; vendas: Venda[] };

let semente: Promise<void> | null = null;

export function useDados() {
  const [d, setD] = useState<Dados>({ lanc: [], pecas: [], tarefas: [], inter: [], vendas: [] });
  const [carregando, setC] = useState(true);
  const [erro, setErro] = useState("");

  const recarregar = useCallback(async () => {
    try {
      const [lanc, pecas, tarefas, inter, vendas] = await Promise.all([
        cols.lanc.listar(), cols.pecas.listar(), cols.tarefas.listar(), cols.inter.listar(), cols.vendas.listar(),
      ]);
      setD({ lanc, pecas, tarefas, inter, vendas });
      setErro("");
    } catch {
      setErro("Não consegui carregar os dados. Verifique a conexão e tente de novo.");
    } finally {
      setC(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        if (!semente) {
          semente = (async () => {
            const [lanc, cfg] = await Promise.all([cols.lanc.listar(), cols.cfg.listar()]);
            if (!lanc.length && !cfg.some((c) => c.chave === "exemplo_apagado")) await criarExemplo();
          })();
        }
        await semente;
      } catch {
        setErro("Não consegui preparar os dados de exemplo.");
      }
      await recarregar();
    })();
    return db.observar(() => { void recarregar(); });
  }, [recarregar]);

  return { d, carregando, erro, recarregar };
}
