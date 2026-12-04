import { cols } from "./colecoes";
import type { Interessado } from "./tipos";

export function valorVenda(texto: string) {
  const s = texto.replace(/^R\$\s*/i, "").trim();
  if (!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(s)) throw new Error("Confira o valor vendido em reais.");
  const n = Number(s.replace(/\./g, "").replace(",", "."));
  if (!(n > 0)) throw new Error("Informe um valor maior que zero.");
  return n;
}

export async function registrarVendas(lancamentoId: string, interessados: Interessado[], valor: number) {
  const vendas = await cols.vendas.listar();
  for (const i of interessados) {
    if (!vendas.some(v => v.lancamento_id === lancamentoId && v.interessado_id === i.id)) {
      const v = await cols.vendas.criar({ lancamento_id: lancamentoId, interessado_id: i.id, valor, origem: "manual", exemplo: false }); vendas.push(v);
    }
    if (i.etapa !== "saiu") await cols.inter.atualizar(i.id, { etapa: "comprou" });
  }
}
