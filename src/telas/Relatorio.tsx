import { Aviso, Botao, Cartao, Titulo } from "../components/ui";
import { doLanc } from "../lib/calculos";
import { brl } from "../lib/datas";
import { estado } from "../lib/datas";
import type { Dados } from "../lib/useDados";
import type { Lancamento } from "../lib/tipos";

export default function Relatorio({ d, l, duplicar }: { d: Dados; l: Lancamento; duplicar: (l: Lancamento) => void }) {
  const x = doLanc(l, d);
  const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1).replace(".", ",")}%` : "0%");
  const origens: Record<string, { i: number; v: number }> = {};
  x.inter.forEach((i) => {
    const o = (origens[i.origem] ??= { i: 0, v: 0 });
    o.i++;
    if (i.etapa === "comprou") o.v++;
  });
  const melhor = Object.entries(origens).sort((a, b) => b[1].v - a[1].v)[0];
  const presentes = x.inter.filter((i) => i.etapa === "presente" || i.etapa === "comprou").length;
  const bateuVendas = x.vendas.length >= l.meta_vendas;
  const bateuInsc = x.inter.length >= l.meta_inscritos;

  const L = ({ t, v }: { t: string; v: string }) => <div className="flex justify-between border-b border-slate-100 py-2 text-sm"><span className="text-slate-600">{t}</span><b>{v}</b></div>;

  return (
    <div className="p-4 lg:p-8">
      <Titulo sub={l.nome} acao={<Botao onClick={() => duplicar(l)}>Duplicar para o próximo lançamento</Botao>}>Relatório</Titulo>
      {estado(l) !== "encerrada" && <div className="mb-4"><Aviso>O lançamento ainda não fechou. Os números abaixo são parciais.</Aviso></div>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Cartao>
          <h2 className="mb-2 font-semibold">Números</h2>
          <L t="Inscritos" v={`${x.inter.length} (meta ${l.meta_inscritos})`} />
          <L t="Presença" v={`${presentes} · ${pct(presentes, x.inter.length)}`} />
          <L t="Vendas" v={`${x.vendas.length} (meta ${l.meta_vendas})`} />
          <L t="Faturamento" v={brl(x.faturamento)} />
          <L t="Conversão de inscrito em comprador" v={pct(x.vendas.length, x.inter.length)} />
          <L t="Peças feitas" v={`${x.feitas} de ${x.pecas.length}`} />
        </Cartao>
        <Cartao>
          <h2 className="mb-2 font-semibold">Inscritos e vendas por origem</h2>
          {Object.entries(origens).map(([o, v]) => <L key={o} t={o} v={`${v.i} inscritos · ${v.v} vendas`} />)}
        </Cartao>
        <Cartao className="space-y-2 text-sm lg:col-span-2">
          <h2 className="font-semibold">Leitura dos números</h2>
          <p>{bateuInsc ? "Você bateu a meta de inscritos." : `Faltaram ${Math.max(0, l.meta_inscritos - x.inter.length)} inscritos para a meta.`}</p>
          <p>{bateuVendas ? "Você bateu a meta de vendas." : `Faltaram ${Math.max(0, l.meta_vendas - x.vendas.length)} vendas para a meta.`}</p>
          {melhor && <p>A origem com mais vendas foi {melhor[0]}, com {melhor[1].v} venda(s). Vale investir mais tempo nela.</p>}
          <Aviso cor="azul">Este texto é calculado pelo sistema a partir dos seus números. A análise escrita por I.A não está ligada neste ambiente.</Aviso>
        </Cartao>
      </div>
    </div>
  );
}
