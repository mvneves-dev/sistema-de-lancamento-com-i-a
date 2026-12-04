import { format, parseISO, differenceInSeconds } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Lancamento } from "./tipos";

export const FMT_ISO = "yyyy-MM-dd'T'HH:mm:ss";
export const iso = (d: Date) => format(d, FMT_ISO);
export const dmy = (s?: string) => (s ? format(parseISO(s), "dd/MM/yyyy") : "-");
export const dmyHm = (s?: string) => (s ? format(parseISO(s), "dd/MM/yyyy 'às' HH:mm") : "-");
export const hm = (s: string) => format(parseISO(s), "HH:mm");
export const diaSemana = (s: string) => format(parseISO(s), "EEE dd/MM", { locale: ptBR });
export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function falta(s: string): string | null {
  const seg = differenceInSeconds(parseISO(s), new Date());
  if (seg <= 0) return null;
  const d = Math.floor(seg / 86400);
  const h = Math.floor((seg % 86400) / 3600);
  const m = Math.floor((seg % 3600) / 60);
  return d > 0 ? `${d}d ${h}h` : `${h}h ${m}min`;
}

export function proximaData(l: Lancamento): { rotulo: string; iso: string } | null {
  const lista = [
    { rotulo: "Inscrições abrem", iso: l.data_inscricoes },
    l.data_evento ? { rotulo: "Aula ou evento", iso: l.data_evento } : null,
    { rotulo: "Vendas abrem", iso: l.data_abertura },
    { rotulo: "Vendas fecham", iso: l.data_fechamento },
  ].filter(Boolean) as { rotulo: string; iso: string }[];
  return lista.find((x) => parseISO(x.iso) > new Date()) ?? null;
}

export type Estado = "inscricoes" | "vendas" | "encerrada";
export function estado(l: Lancamento): Estado {
  const agora = new Date();
  if (agora > parseISO(l.data_fechamento)) return "encerrada";
  if (agora >= parseISO(l.data_abertura)) return "vendas";
  return "inscricoes";
}

export function preencher(t: string, l: Lancamento, vendidas: number) {
  const m: Record<string, string> = {
    nome: l.nome,
    preco: l.preco_texto,
    data_evento: l.data_evento ? dmyHm(l.data_evento) : "data a confirmar",
    data_fechamento: dmy(l.data_fechamento),
    link_compra: `/c/${l.slug}`,
    link_aula: `/a/${l.slug}`,
    vagas_restantes: l.vagas_total ? String(Math.max(0, l.vagas_total - vendidas)) : "",
  };
  return t.replace(/\{([a-z_]+)\}/g, (x, k) => (k in m ? m[k] : x));
}
