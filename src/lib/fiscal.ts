import type { Lancamento } from "./tipos";

export type Alerta = { nivel: "bloqueia" | "confirma"; msg: string };

export function fiscal(p: { texto: string; assunto?: string; quando: string }, l: Lancamento): Alerta[] {
  const t = `${p.assunto ?? ""}\n${p.texto}`;
  const a: Alerta[] = [];
  if (!p.texto.trim()) a.push({ nivel: "bloqueia", msg: "Escreva o texto antes de aprovar." });
  if (!p.quando || Number.isNaN(new Date(p.quando).getTime())) a.push({ nivel: "bloqueia", msg: "Informe uma data válida antes de aprovar." });

  const termo = /últimas vagas|só hoje|acaba hoje|últimas horas/i.exec(t);
  if (termo) {
    if (p.quando.slice(0, 10) !== l.data_fechamento.slice(0, 10)) {
      a.push({ nivel: "bloqueia", msg: `"${termo[0]}" só pode aparecer no dia do fechamento. Tire ou mude a data da peça.` });
    } else if (/vagas/i.test(termo[0]) && !l.vagas_total) {
      a.push({ nivel: "bloqueia", msg: `"${termo[0]}" exige o total de vagas preenchido no cadastro.` });
    }
  }

  const reData = /\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/g;
  const datas = t.match(reData);
  if (datas) a.push({ nivel: "confirma", msg: `Data escrita à mão (${datas.join(", ")}). Use uma etiqueta como {data_evento}.` });

  const limpo = t.replace(reData, "").replace(/\{[a-z_]+\}/g, "");
  const cadastro = [l.preco_texto, l.garantia, l.provas, l.bonus, l.vagas_total, l.promessa, l.o_que_e, l.dor, l.para_quem].join(" ");
  const fora = (limpo.match(/\d+/g) ?? []).filter((n) => !cadastro.includes(n));
  if (fora.length) a.push({ nivel: "confirma", msg: `Número que não está no cadastro: ${[...new Set(fora)].join(", ")}.` });

  const nomes = [...t.matchAll(/(?:depoimento d[aeo]|segundo|conta a)\s+([A-ZÀ-Ú][a-zà-ú]+)/g)].map((m) => m[1]);
  const semProva = nomes.filter((n) => !l.provas.includes(n));
  if (semProva.length) a.push({ nivel: "confirma", msg: `Nome que não está em Provas: ${semProva.join(", ")}.` });

  if (/ganh(e|ar|o garantido)|fatur(e|ar)|renda extra garantida|lucro garantido|\bR\$\s?\d[\d.]*\s+por m[eê]s/i.test(t)) {
    a.push({ nivel: "confirma", msg: "Parece promessa de ganho em dinheiro. Prometa o resultado, não o faturamento." });
  }
  return a;
}
