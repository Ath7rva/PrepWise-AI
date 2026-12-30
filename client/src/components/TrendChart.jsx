import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDate } from "../lib/format";

function Note({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { role, score, date } = payload[0].payload;
  return <div className="rounded-md border border-line bg-sheet px-3 py-2"><b>{score}</b> {role}<br /><span className="text-soft">{formatDate(date)}</span></div>;
}

export default function TrendChart({ points }) {
  const rows = points.map((point, index) => ({ ...point, name: index + 1 }));
  return (
    <div className="mt-4 h-64" role="img" aria-label={`Scores in order: ${points.map((point) => point.score).join(", ")}`}>
      <ResponsiveContainer width="100%" height={256} initialDimension={{ width: 480, height: 256 }}>
        <LineChart data={rows} margin={{ top: 8, right: 12, left: -22, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--c-line)" />
          <XAxis dataKey="name" tick={{ fill: "var(--c-soft)" }} stroke="var(--c-line)" tickLine={false} padding={{ left: 16, right: 16 }} />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: "var(--c-soft)" }} axisLine={false} tickLine={false} />
          <Tooltip content={<Note />} cursor={{ stroke: "var(--c-line)" }} />
          <Line dataKey="score" stroke="var(--c-ink)" strokeWidth={3} dot={{ r: 5, fill: "var(--c-sheet)", strokeWidth: 3 }} activeDot={{ r: 6 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
