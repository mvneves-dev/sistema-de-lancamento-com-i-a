type Registro = { id: string; criado_em: string; atualizado_em: string };
export type ConfiguracaoIA = { apiKey: string; baseUrl: string; model: string };
const PREFIXO = "app:sistema-de-lancamento-com-i-a:";
const CHAVE_IA = PREFIXO + "integracao:ia";
const agora = () => new Date().toISOString();
const novoId = () => globalThis.crypto?.randomUUID?.() ?? `registro-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
function conferir(nome: string) { if (!/^[a-z0-9_]{1,40}$/.test(nome)) throw new Error("Nome de coleção inválido."); }
function ler<T extends Registro>(nome: string): T[] {
  try {
    const salvo = localStorage.getItem(PREFIXO + nome);
    if (salvo === null) return [];
    const lista: unknown = JSON.parse(salvo);
    if (!Array.isArray(lista) || lista.some(x => !x || typeof x !== "object" || typeof x.id !== "string" || !x.id)) throw new Error();
    return lista as T[];
  } catch { throw new Error("Não foi possível ler os dados locais. Os registros existentes foram preservados."); }
}
function gravar<T extends Registro>(nome: string, lista: T[]) {
  try { localStorage.setItem(PREFIXO + nome, JSON.stringify(lista)); }
  catch { throw new Error("O navegador não tem espaço disponível para guardar os dados."); }
}
export const db = {
  observar(callback: () => void) {
    const mudou = (ev: StorageEvent) => { if (!ev.key || ev.key.startsWith(PREFIXO)) callback(); };
    addEventListener("storage", mudou); return () => removeEventListener("storage", mudou);
  },
  colecao<T extends Registro>(nome: string) {
    return {
      listar: async (): Promise<T[]> => { conferir(nome); return ler<T>(nome); },
      obter: async (id: string): Promise<T | null> => { conferir(nome); return ler<T>(nome).find(x => x.id === id) ?? null; },
      criar: async (dados: Omit<T, keyof Registro> & Partial<Registro>): Promise<T> => {
        conferir(nome); const lista = ler<T>(nome); const iso = agora();
        const item = { ...dados, id: novoId(), criado_em: iso, atualizado_em: iso } as T;
        lista.unshift(item); gravar(nome, lista); return item;
      },
      atualizar: async (id: string, dados: Partial<T>): Promise<T> => {
        conferir(nome); const lista = ler<T>(nome); const i = lista.findIndex(x => x.id === id);
        if (i < 0) throw new Error("Esse registro não existe mais.");
        lista[i] = { ...lista[i], ...dados, id: lista[i].id, criado_em: lista[i].criado_em, atualizado_em: agora() };
        gravar(nome, lista); return lista[i];
      },
      remover: async (id: string): Promise<void> => {
        conferir(nome); const lista = ler<T>(nome); const i = lista.findIndex(x => x.id === id);
        if (i < 0) throw new Error("Esse registro não existe mais.");
        lista.splice(i, 1); gravar(nome, lista);
      },
    };
  },
};
export const compartilhados = { colecao: db.colecao, observar: db.observar };

export function lerConfiguracaoIA(): ConfiguracaoIA {
  let c: Partial<ConfiguracaoIA> = {};
  try { c = JSON.parse(localStorage.getItem(CHAVE_IA) ?? "{}"); } catch { /* usa env defaults */ }
  return {
    apiKey: c.apiKey ?? import.meta.env.VITE_OPENAI_API_KEY ?? "",
    baseUrl: c.baseUrl ?? import.meta.env.VITE_OPENAI_BASE_URL ?? "https://api.openai.com/v1",
    model: c.model ?? import.meta.env.VITE_OPENAI_MODEL ?? "gpt-4o-mini",
  };
}
export function salvarConfiguracaoIA(c: ConfiguracaoIA) { localStorage.setItem(CHAVE_IA, JSON.stringify(c)); }
async function chamarIA(payload: Record<string, unknown>, config = lerConfiguracaoIA()) {
  if (!config.apiKey.trim()) throw new Error("Configure uma API Key em Ajustes para reescrever peças. A geração por modelos locais continua disponível.");
  let url: URL;
  try { url = new URL(`${config.baseUrl.replace(/\/+$/, "")}/chat/completions`); }
  catch { throw new Error("A URL base da API não é válida."); }
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` }, body: JSON.stringify({ ...payload, model: payload.model ?? config.model }) });
  if (!res.ok) throw new Error(`Falha na API de IA (${res.status}). Confira URL, chave, modelo e CORS.`);
  return res.json() as Promise<unknown>;
}
export const ia = { perguntar: (_pergunta: string, opcoes: Record<string, unknown>) => chamarIA(opcoes) };
export async function testarConfiguracaoIA(c: ConfiguracaoIA) {
  const res = await chamarIA({ max_tokens: 20, messages: [{ role: "user", content: "Responda somente: conexão OK" }] }, c) as { choices?: { message?: { content?: string } }[] };
  if (!res.choices?.[0]?.message?.content) throw new Error("A API respondeu sem uma mensagem válida.");
  return "Conexão com o modelo confirmada.";
}

export const arquivos = {
  async enviar(arquivo: Blob): Promise<{ id: string; url: string }> {
    if (!arquivo?.type.startsWith("image/") || arquivo.type.includes("svg")) throw new Error("Envie uma imagem JPG, PNG, WebP ou GIF.");
    const url = await new Promise<string>((resolve, reject) => { const leitor = new FileReader(); leitor.onload = () => resolve(String(leitor.result)); leitor.onerror = () => reject(new Error("Não foi possível ler o arquivo.")); leitor.readAsDataURL(arquivo); });
    return { id: novoId(), url };
  },
  async apagar(_id: string) {},
};

