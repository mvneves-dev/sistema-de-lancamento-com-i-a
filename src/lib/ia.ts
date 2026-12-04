import { ia } from "../nucleo";
import type { Lancamento, Peca } from "./tipos";

export async function reescreverPeca(l: Lancamento, p: Peca, texto: string, assunto: string) {
  const r = await ia.perguntar("reescrever-peca", {
    max_tokens: 1800, response_format: { type: "json_object" },
    messages: [{ role: "system", content: 'Reescreva uma peça de lançamento em português do Brasil, no tom e canal informados. Use somente a oferta cadastrada. Não invente urgência, vagas, preço, data, bônus, promessa nem depoimento. Preserve etiquetas entre chaves como {nome}, {preco}, {link_compra}, {data_evento}. JSON {"texto":"","assunto":""}; assunto só é necessário para e-mail. O dono revisa no fiscal da verdade e aprova antes de publicar.' }, { role: "user", content: JSON.stringify({ lancamento: l, peca: { canal: p.canal, objetivo: p.objetivo, fase: p.fase }, texto, assunto }) }],
  }) as { choices?: { message?: { content?: string } }[] };
  let j: { texto?: unknown; assunto?: unknown };
  try { j = JSON.parse(r.choices?.[0]?.message?.content ?? ""); } catch { throw new Error("O modelo não retornou uma peça JSON válida."); }
  if (typeof j.texto !== "string" || !j.texto.trim() || j.texto.length > 10000 || (p.canal === "email" && (typeof j.assunto !== "string" || !j.assunto.trim()))) throw new Error("A peça retornada está incompleta.");
  return { texto: j.texto.trim(), assunto: typeof j.assunto === "string" ? j.assunto.slice(0, 300) : assunto };
}
