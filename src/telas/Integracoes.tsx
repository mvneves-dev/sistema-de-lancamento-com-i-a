import { useState } from "react";
import { Aviso, Botao, Cartao, Titulo, campo } from "../components/ui";
import { lerConfiguracaoIA, salvarConfiguracaoIA, testarConfiguracaoIA } from "../nucleo";

export default function Integracoes() {
  const [config, setConfig] = useState(lerConfiguracaoIA);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const salvar = () => {
    try { salvarConfiguracaoIA(config); setErro(""); setMensagem("Configuração salva neste navegador."); }
    catch { setErro("Não foi possível salvar a configuração local."); }
  };
  const testar = async () => {
    setOcupado(true); setErro(""); setMensagem("");
    try { setMensagem(await testarConfiguracaoIA(config)); }
    catch (e) { setErro(e instanceof Error ? e.message : "Falha ao testar a conexão."); }
    finally { setOcupado(false); }
  };
  return <div className="p-4 lg:p-8">
    <Titulo sub="Reescrita opcional das peças por um modelo compatível com Chat Completions.">Ajustes de IA</Titulo>
    <Cartao className="max-w-3xl space-y-4">
      <label className="block text-sm">API Key<input className={campo} type="password" autoComplete="off" value={config.apiKey} onChange={e => setConfig({ ...config, apiKey: e.target.value })} placeholder="sk-…" /></label>
      <label className="block text-sm">URL base da API<input className={campo} type="url" value={config.baseUrl} onChange={e => setConfig({ ...config, baseUrl: e.target.value })} placeholder="https://api.openai.com/v1" /></label>
      <label className="block text-sm">Modelo<input className={campo} value={config.model} onChange={e => setConfig({ ...config, model: e.target.value })} placeholder="gpt-4o-mini" /></label>
      <div className="flex flex-wrap gap-2"><Botao tipo="neutro" disabled={ocupado} onClick={testar}>{ocupado ? "Testando..." : "Testar conexão"}</Botao><Botao onClick={salvar}>Salvar</Botao></div>
      {erro && <Aviso cor="vermelho">{erro}</Aviso>}{mensagem && <Aviso cor="azul">{mensagem}</Aviso>}
      <Aviso cor="amarelo">A chave fica no localStorage e chamadas saem do navegador. Para builds públicos, não exponha segredos: use um proxy backend. Provedores compatíveis devem permitir CORS.</Aviso>
      <p className="text-xs text-slate-500">Sem API Key, calendários, modelos locais, revisão fiscal, cadastro de interessados e relatórios continuam funcionando. O e-mail não é enviado por este aplicativo.</p>
    </Cartao>
  </div>;
}
