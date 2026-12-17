import { type FormEvent, useState } from 'react';
import type { IndicatorResult, KpiKey } from '@/shared/api/types';
import { formatValue } from '@/shared/lib/format';
import { Button, ScoreBar } from '@/shared/ui';

interface KpiTableProps {
  indicators: IndicatorResult[];
  saving: boolean;
  onSave: (key: KpiKey, value: number, previous: number) => void;
}

export function KpiTable({ indicators, saving, onSave }: KpiTableProps) {
  // which row is being edited and its draft value: pure UI state, stays local
  const [editing, setEditing] = useState<KpiKey | null>(null);
  const [draft, setDraft] = useState('');

  const startEdit = (ind: IndicatorResult) => {
    setEditing(ind.key);
    setDraft(String(ind.value));
  };

  const submit = (e: FormEvent, ind: IndicatorResult) => {
    e.preventDefault();
    const value = Number(draft);
    if (draft.trim() === '' || Number.isNaN(value)) return;
    setEditing(null);
    if (value !== ind.value) onSave(ind.key, value, ind.value);
  };

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Indicator</th>
            <th>Value</th>
            <th>Benchmark</th>
            <th>Weight</th>
            <th className="col-score">Score</th>
          </tr>
        </thead>
        <tbody>
          {indicators.map((ind) => (
            <tr key={ind.key}>
              <td>
                {ind.label}
                {ind.unit && <small className="muted"> {ind.unit}</small>}
              </td>
              <td>
                {editing === ind.key ? (
                  <form className="cell-form" onSubmit={(e) => submit(e, ind)}>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      autoFocus
                    />
                    <Button type="submit">Save</Button>
                    <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                  </form>
                ) : (
                  <span className="cell-value">
                    {formatValue(ind.value, ind.unit)}
                    <button className="link-btn" disabled={saving} onClick={() => startEdit(ind)}>
                      edit
                    </button>
                  </span>
                )}
              </td>
              <td>{formatValue(ind.benchmark, ind.unit)}</td>
              <td>{ind.weight}%</td>
              <td>
                <ScoreBar score={ind.score} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
