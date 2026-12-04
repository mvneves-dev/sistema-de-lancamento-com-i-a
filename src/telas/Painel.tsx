import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Aviso, Barra, Cartao, Contagem, Titulo } from "../components/ui";
import { FASES, COR_FASE } from "../lib/calendario";
import { doLanc, listaFalta } from "../lib/calculos";
import { brl, dmyHm, proximaData } from "../lib/datas";
import type { Dados } from "../lib/useDados";
import type { Lancamento } from "../lib/tipos";

export default function Painel({ d, l }: { d: Dados; l: Lancamento }) {
  const x = doLanc(l, d);
  const prox = proximaData(l);
  const falta = listaFalta(l, d);
  const presentes = x.inter.filter((i) => i.etapa === "presente" || i.etapa === "comprou").length;

  const porDia: Record<string, number> = {};
  x.inter.forEach((i) => { const k = i.inscrito_em.slice(0, 10); porDia[k] = (porDia[k] ?? 0) + 1; });
  let acc = 0;
  const serie = Object.keys(porDia).sort().map((k) => ({ dia: k.slice(8) + "/" + k.slice(5, 7), total: (acc += porDia[k]) }));

  const Num = ({ t, v, s }: { t: string; v: string; s?: string }) => (
    <Cartao><p className="text-xs text-slate-500">{t}</p><p className="text-2xl font-semibold">{v}</p>{s && <p className="text-xs text-slate-500">{s}</p>}</Cartao>
  );

  return (
    <div className="p-4 lg:p-8">
      <Titulo sub={l.nome}>Painel</Titulo>
      <div className="mb-4 rounded-xl bg-slate-900 p-5 text-white">
        {prox ? (
          <>
            <p className="text-xs uppercase tracking-widest text-emerald-300">{prox.rotulo}</p>
            <p className="text-3xl font-semibold"><Contagem iso={prox.iso} /></p>
            <p className="text-sm text-slate-300">{dmyHm(prox.iso)}</p>
          </>
        ) : <p>Todas as datas deste lançamento já passaram.</p>}
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Num t="Inscritos" v={`${x.inter.length}`} s={`meta ${l.meta_inscritos}`} />
        <Num t="Presença" v={`${presentes}`} s={x.inter.length ? `${Math.round((presentes / x.inter.length) * 100)}% dos inscritos` : ""} />
        <Num t="Vendas" v={`${x.vendas.length}`} s={`meta ${l.meta_vendas} · ${brl(x.faturamento)}`} />
        <Num t="Conversão" v={`${x.conversao.toFixed(1).replace(".", ",")}%`} s="inscrito em comprador" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Cartao>
          <h2 className="mb-3 font-semibold">Feito e falta por fase</h2>
          <div className="space-y-3">
            {FASES.map((f) => {
              const ps = x.pecas.filter((p) => p.fase === f);
              const fe = ps.filter((p) => p.status === "enviada" || p.status === "publicada").length;
              return (
                <div key={f}>
                  <div className="mb-1 flex justify-between text-sm"><span>{f}</span><span className="text-slate-500">{fe} feitas, {ps.length - fe} faltam</span></div>
                  <Barra valor={fe} total={ps.length} cor={COR_FASE[f]} />
                </div>
              );
            })}
          </div>
        </Cartao>
        <Cartao>
          <h2 className="mb-3 font-semibold">Falta</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">{falta.map((f) => <li key={f}>{f}</li>)}</ul>
        </Cartao>
        <Cartao className="lg:col-span-2">
          <h2 className="mb-3 font-semibold">Inscritos acumulados contra a meta</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={serie}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dia" fontSize={12} />
                <YAxis fontSize={12} domain={[0, Math.max(l.meta_inscritos, acc)]} />
                <Tooltip />
                <ReferenceLine y={l.meta_inscritos} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "meta", fontSize: 11 }} />
                <Line type="monotone" dataKey="total" stroke="#059669" strokeWidth={2} dot={false} name="Inscritos" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Cartao>
        <Cartao className="lg:col-span-2">
          <h2 className="mb-2 font-semibold">E-mails</h2>
          <Aviso>Sem dados de entrega, abertura e clique: o envio de e-mail não está ligado a este sistema. As peças marcadas como enviadas: {x.pecas.filter((p) => p.canal === "email" && p.status === "enviada").length}.</Aviso>
        </Cartao>
      </div>
    </div>
  );
}
