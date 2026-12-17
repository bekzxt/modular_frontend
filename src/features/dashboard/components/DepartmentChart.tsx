import { scoreLevel } from '@/shared/lib/format';

interface DepartmentChartProps {
  data: { department: string; score: number; staffCount: number }[];
}

const WIDTH = 440;
const HEIGHT = 200;
const BOTTOM = 34;
const TOP = 18;

// Plain SVG bar chart, a chart library is not worth it for 4 bars.
export function DepartmentChart({ data }: DepartmentChartProps) {
  const slot = WIDTH / Math.max(data.length, 1);
  const barWidth = Math.min(slot * 0.5, 60);
  const chartHeight = HEIGHT - BOTTOM - TOP;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="chart" role="img" aria-label="Average score by department">
      {[50, 75].map((line) => {
        const y = HEIGHT - BOTTOM - (line / 100) * chartHeight;
        return (
          <g key={line}>
            <line x1={0} x2={WIDTH} y1={y} y2={y} className="chart-grid" />
            <text x={2} y={y - 3} className="chart-label">
              {line}
            </text>
          </g>
        );
      })}
      <line x1={0} x2={WIDTH} y1={HEIGHT - BOTTOM} y2={HEIGHT - BOTTOM} className="chart-axis" />

      {data.map((d, i) => {
        const h = (d.score / 100) * chartHeight;
        const x = i * slot + (slot - barWidth) / 2;
        const y = HEIGHT - BOTTOM - h;
        return (
          <g key={d.department}>
            <rect x={x} y={y} width={barWidth} height={h} rx={4} className={`chart-bar level-${scoreLevel(d.score)}`} />
            <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" className="chart-value">
              {d.score.toFixed(1)}
            </text>
            <text x={x + barWidth / 2} y={HEIGHT - 18} textAnchor="middle" className="chart-label">
              {d.department}
            </text>
            <text x={x + barWidth / 2} y={HEIGHT - 5} textAnchor="middle" className="chart-label">
              {d.staffCount} people
            </text>
          </g>
        );
      })}
    </svg>
  );
}
