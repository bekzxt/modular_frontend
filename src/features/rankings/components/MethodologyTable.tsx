import type { KpiKey, Ranking } from '@/shared/api/types';

interface MethodologyTableProps {
  rankings: Ranking[];
  selectedId: string;
}

// Rows are KPIs, columns are rankings: weight and benchmark of each KPI.
export function MethodologyTable({ rankings, selectedId }: MethodologyTableProps) {
  const keys: KpiKey[] = [];
  const labels: Partial<Record<KpiKey, string>> = {};
  rankings.forEach((r) =>
    r.indicators.forEach((i) => {
      if (!keys.includes(i.key)) keys.push(i.key);
      labels[i.key] = i.unit ? `${i.label}, ${i.unit}` : i.label;
    }),
  );

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Indicator</th>
            {rankings.map((r) => (
              <th key={r.id} className={r.id === selectedId ? 'selected' : ''}>
                {r.name}
                <small className="muted"> weight / benchmark</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {keys.map((key) => (
            <tr key={key}>
              <td>{labels[key]}</td>
              {rankings.map((r) => {
                const ind = r.indicators.find((i) => i.key === key);
                return (
                  <td key={r.id} className={r.id === selectedId ? 'selected' : ''}>
                    {ind ? `${ind.weight}% / ${ind.benchmark}` : <span className="muted">not used</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
