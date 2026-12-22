import type { GoalAnswer } from "@/lib/questions";

export function GoalReply({ data }: { data: GoalAnswer }) {
  const matches = data.rows.map(row => (
    <div key={row.id}>
      <strong>{row.match}</strong>
      <small>{row.detail}</small>
    </div>
  ));
  return (
    <div className="goal-answer">
      {!data.rows.length && <p>No matching fixtures in the returned data.</p>}
      {matches.slice(0, 5)}
      {data.rows.length > 5 && (
        <details>
          <summary>Show {data.rows.length - 5} more matches</summary>
          {matches.slice(5)}
        </details>
      )}
      {data.partial && <p>Only part of the fixture list was available.</p>}
      <small>Checked {data.checked.slice(0,16).replace("T"," ")} UTC · Scores may be delayed</small>
      <a href="https://goal-api.com/documentation" target="_blank" rel="noreferrer">Goal API ↗</a>
      <code>GET {data.source}</code>
    </div>
  );
}
