import { Icons } from "../icons";

function Metrics() {
  const metrics = [
    ["green", "Atendimentos abertos", "42", "+8 hoje", "12 com humano · 30 com Ana IA"],
    ["coral", "Aguardando resposta", "7", "+3", "SLA medio · 4m 12s"],
    ["blue", "Resolvidos hoje", "128", "+22%", "91 finalizados pela IA"],
    ["ink", "Conversoes", "19", "R$ 4.380", "Taxa de conversao · 14,8%"],
    ["amber", "Resolucao pela IA", "71%", "+5pp", "Ana IA respondeu 91 hoje"]
  ];

  return (
    <section className="metrics">
      {metrics.map(([color, label, value, badge, sub]) => (
        <article key={label}>
          <small><span className={`label ${color}`} />{label}</small>
          <strong>{value}</strong>
          <em className={color === "coral" ? "warn" : ""}>{badge}</em>
          <p>{sub}</p>
        </article>
      ))}
    </section>
  );
}

export function DashboardView({ onDateClick }: { onDateClick: () => void }) {
  return (
    <section className="view dashboard-view active">
      <div className="dashboard-head">
        <div>
          <h2>Dashboard</h2>
          <p>Visao geral dos atendimentos, conversoes e desempenho da IA.</p>
        </div>
        <button className="date-btn" type="button" onClick={onDateClick}><Icons.calendar />Hoje · 16 mai</button>
      </div>
      <Metrics />
      <div className="dashboard-grid">
        <article className="dashboard-panel wide">
          <h3>Fluxo de atendimento</h3>
          <div className="funnel-row"><span>IA atendendo</span><strong>30</strong><i style={{ width: "72%" }} /></div>
          <div className="funnel-row"><span>Aguardando cliente</span><strong>11</strong><i style={{ width: "42%" }} /></div>
          <div className="funnel-row"><span>Precisa humano</span><strong>7</strong><i style={{ width: "28%" }} /></div>
          <div className="funnel-row"><span>Agendado</span><strong>19</strong><i style={{ width: "52%" }} /></div>
        </article>
        <article className="dashboard-panel">
          <h3>IA hoje</h3>
          <strong>71%</strong>
          <p>das conversas foram resolvidas sem intervencao humana.</p>
        </article>
        <article className="dashboard-panel">
          <h3>Conversoes</h3>
          <strong>R$ 4.380</strong>
          <p>em oportunidades fechadas ou agendadas hoje.</p>
        </article>
      </div>
    </section>
  );
}
