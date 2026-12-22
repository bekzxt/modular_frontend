interface StaffStatsProps {
  stats: { count: number; average: number; median: number; belowHalf: number };
}

export function StaffStats({ stats }: StaffStatsProps) {
  return (
    <div className="staff-stats">
      <span>
        <strong>{stats.count}</strong> people
      </span>
      <span>
        average score <strong>{stats.average.toFixed(1)}</strong>
      </span>
      <span>
        median <strong>{stats.median.toFixed(1)}</strong>
      </span>
      <span>
        below 50 points: <strong>{stats.belowHalf}</strong>
      </span>
    </div>
  );
}
