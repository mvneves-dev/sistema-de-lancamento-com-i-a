import { Download } from "lucide-react";
import { useState } from "react";
import { Aviso, Botao, Cartao, Selo, Titulo, campo, Vazio } from "../components/ui";
import { cols, lote } from "../lib/colecoes";
import { doLanc } from "../lib/calculos";
import { brl, dmy } from "../lib/datas";
import type { Dados } from "../lib/useDados";
import type { Lancamento } from "../lib/tipos";
import { registrarVendas, valorVenda } from "../lib/vendas";

export default function Interessados({ d, l, recarregar }: { d: Dados; l: Lancamento; recarregar: () => void }) {
  const x = doLanc(l, d);
  const [busca, setBusca] = useState("");
  const [etapa, setEtapa] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const [csv, setCsv] = useState("");
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [valor, setValor] = useState(l.preco_texto);
  const agir = async (fn: () => Promise<void>) => {
    if (ocupado) return; setOcupado(true); setErro(""); setMsg("");
    try { await fn(); } catch { setErro("Não consegui concluir. Seus dados continuam aqui; tente de novo para retomar sem duplicar."); }
    finally { setOcupado(false); }
  };

  const lista = x.inter.filter((i) => (!etapa || i.etapa === etapa) && (i.nome + i.email + i.origem).toLowerCase().includes(busca.toLowerCase()));
  const porOrigem: Record<string, number> = {};
  x.inter.forEach((i) => (porOrigem[i.origem] = (porOrigem[i.origem] ?? 0) + 1));

  const alt = (id: string) => setSel((s) => (s.includes(id) ? s.filter((y) => y !== id) : [...s, id]));

  async function presenca() {
    await lote(x.inter.filter((i) => sel.includes(i.id) && i.etapa === "inscrito"), (i) => cols.inter.atualizar(i.id, { etapa: "presente" }));
    setSel([]); recarregar();
  }
  async function venda() {
    await registrarVendas(l.id, x.inter.filter((i) => sel.includes(i.id)), valorVenda(valor));
    setSel([]); recarregar();
  }
  async function sair() {
    await lote(x.inter.filter((i) => sel.includes(i.id)), (i) => cols.inter.atualizar(i.id, { etapa: "saiu", aceita_email: false, aceita_whatsapp: false }));
    setSel([]); recarregar();
  }
  async function importar() {
    const linhas = csv.split("\n").map((s) => s.split(/[,;]/).map((c) => c.trim())).filter((c) => /^\S+@\S+\.\S+$/.test(c[1] ?? ""));
    const conhecidos = new Set((await cols.inter.listar()).filter(i => i.lancamento_id === l.id).map(i => i.email.trim().toLowerCase()));
    let novos = 0;
    for (const c of linhas) {
      const email = c[1].toLowerCase(); if (conhecidos.has(email)) continue;
      await cols.inter.criar({
      lancamento_id: l.id, nome: c[0] || c[1], email, whatsapp: c[2], aceita_email: true, aceita_whatsapp: false,
      texto_do_consentimento: "Importado pelo dono da lista, que confirma ter autorização.", origem: "importado", etapa: "inscrito", inscrito_em: new Date().toISOString().slice(0, 19),
      }); conhecidos.add(email); novos++;
    }
    setMsg(`${novos} importado(s), ${linhas.length - novos} já estavam na lista ou eram repetidos.`);
    setCsv(""); recarregar();
  }
  function exportar() {
    const t = "nome,email,whatsapp,origem,etapa\n" + x.inter.map((i) => [i.nome, i.email, i.whatsapp ?? "", i.origem, i.etapa].join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" }));
    a.download = "interessados.csv";
    a.click();
  }

  return (
    <div className="p-4 lg:p-8">
      <Titulo sub={`${x.inter.length} na lista · ${x.vendas.length} vendas · ${brl(x.faturamento)}`} acao={<Botao tipo="neutro" onClick={exportar}><Download size={16} />Exportar CSV</Botao>}>Interessados</Titulo>
      {erro && <p role="alert" className="mb-3 text-sm text-red-700">{erro}</p>}
      <div className="mb-3 flex flex-wrap gap-2 text-xs">{Object.entries(porOrigem).map(([o, n]) => <Selo key={o} cor="azul">{o}: {n}</Selo>)}</div>
      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_180px]">
        <input className={campo} placeholder="Buscar por nome, e-mail ou origem" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select className={campo} value={etapa} onChange={(e) => setEtapa(e.target.value)}><option value="">Todas as etapas</option><option value="inscrito">Inscrito</option><option value="presente">Presente</option><option value="comprou">Comprou</option><option value="saiu">Saiu</option></select>
      </div>
      {sel.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-slate-900 p-3 text-sm text-white">
          <span>{sel.length} selecionado(s)</span>
          <label>Valor da venda (R$)<input className={campo + " text-slate-900"} inputMode="decimal" value={valor} onChange={e => setValor(e.target.value)} /></label>
          <Botao disabled={ocupado} onClick={() => agir(presenca)}>Marcar presença</Botao>
          <Botao disabled={ocupado} tipo="neutro" onClick={() => agir(venda)}>Lançar venda manual</Botao>
          <Botao disabled={ocupado} tipo="perigo" onClick={() => agir(sair)}>Marcar como saiu</Botao>
        </div>
      )}
      {!lista.length ? <Vazio titulo="Ninguém por aqui" texto="Quem se inscrever na página, ou for importado, aparece nesta lista." /> : (
        <Cartao className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="w-12 p-3"></th><th className="p-3">Nome</th><th className="p-3">E-mail</th><th className="p-3">Origem</th><th className="p-3">Inscrição</th><th className="p-3">Etapa</th></tr></thead>
            <tbody>
              {lista.slice(0, 200).map((i) => (
                <tr key={i.id} className="border-t border-slate-100">
                  <td className="p-3"><input type="checkbox" className="h-5 w-5" aria-label={`Selecionar ${i.nome}`} checked={sel.includes(i.id)} onChange={() => alt(i.id)} /></td>
                  <td className="p-3 font-medium">{i.nome}</td><td className="p-3 text-slate-600">{i.email}</td><td className="p-3">{i.origem}</td><td className="p-3">{dmy(i.inscrito_em)}</td>
                  <td className="p-3"><Selo cor={i.etapa === "comprou" ? "verde" : i.etapa === "presente" ? "azul" : i.etapa === "saiu" ? "vermelho" : "cinza"}>{i.etapa}</Selo></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Cartao>
      )}
      <Cartao className="mt-4 space-y-2">
        <h2 className="font-semibold">Importar lista</h2>
        <Aviso>Importe só contatos que autorizaram receber. Uma pessoa por linha: nome, e-mail, WhatsApp.</Aviso>
        <textarea className={`${campo} min-h-[90px]`} value={csv} onChange={(e) => setCsv(e.target.value)} placeholder="Maria, maria@email.com, 11999999999" />
        <Botao disabled={!csv.trim() || ocupado} onClick={() => agir(importar)}>Importar</Botao>
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
      </Cartao>
    </div>
  );
}
