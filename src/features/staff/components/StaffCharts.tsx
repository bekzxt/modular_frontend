import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts';

interface StaffChartsProps {
  histogram: { range: string; people: number }[];
  positions: { position: string; score: number }[];
  sample: { name: string; hIndex: number; citations: number }[];
}

export function StaffCharts({ histogram, positions, sample }: StaffChartsProps) {
  return (
    <>
      <h3>Score distribution</h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={histogram}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="range" stroke="var(--muted)" />
          <YAxis stroke="var(--muted)" />
          <Tooltip contentStyle={{ background: 'var(--surface)' }} />
          <Bar dataKey="people" fill="var(--primary)" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>

      <h3>Average score by position</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={positions} layout="vertical">
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis type="number" domain={[0, 100]} stroke="var(--muted)" />
          <YAxis type="category" dataKey="position" width={140} stroke="var(--muted)" />
          <Tooltip contentStyle={{ background: 'var(--surface)' }} />
          <Bar dataKey="score" fill="var(--primary)" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>

      <h3>h-index and citations per paper ({sample.length} people)</h3>
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart>
          <CartesianGrid stroke="var(--border)" />
          <XAxis type="number" dataKey="hIndex" name="h-index" stroke="var(--muted)" />
          <YAxis type="number" dataKey="citations" name="citations per paper" stroke="var(--muted)" />
          <Tooltip contentStyle={{ background: 'var(--surface)' }} />
          <Scatter data={sample} fill="var(--primary)" fillOpacity={0.5} isAnimationActive={false} />
        </ScatterChart>
      </ResponsiveContainer>
    </>
  );
}
