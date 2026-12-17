import type { StaffSummary } from '@/shared/api/types';
import { ScoreBar } from '@/shared/ui';

interface StaffListProps {
  items: StaffSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function StaffList({ items, selectedId, onSelect }: StaffListProps) {
  if (items.length === 0) return <p className="muted">Nobody matches the filter.</p>;

  return (
    <ul className="staff-list">
      {items.map((m) => (
        <li key={m.id}>
          <button className={`staff-item ${m.id === selectedId ? 'active' : ''}`} onClick={() => onSelect(m.id)}>
            <span>
              <strong>{m.name}</strong>
              <small className="muted">
                {m.position}, {m.department}
              </small>
            </span>
            <ScoreBar score={m.score} />
          </button>
        </li>
      ))}
    </ul>
  );
}
