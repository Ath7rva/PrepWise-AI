import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDate, shortDate } from "../lib/format";

function Detail({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { role, score, date } = payload[0].payload;
  return <div className="rounded-lg border border-line bg-sheet px-3 py-2 text-sm"><b>{score}</b> {role}<br /><span className="text-soft">{formatDate(date)}</span></div>;
}

export default function TrendChart({ points }) {
  const rows = points.map((point, index) => ({ ...point, order: index }));
  const tick = { fill: "var(--c-soft)", fontSize: 13 };
  return (
    <div className="mt-5 h-60" role="img" aria-label={`Scores in order: ${points.map((point) => point.score).join(", ")}`}>
      <ResponsiveContainer width="100%" height={240} initialDimension={{ width: 480, height: 240 }}>
        <AreaChart data={rows} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--c-line)" />
          <XAxis dataKey="order" tickFormatter={(order) => shortDate(points[order]?.date)} tick={tick} stroke="var(--c-line)" tickLine={false} padding={{ left: 18, right: 18 }} minTickGap={24} />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip content={<Detail />} cursor={{ stroke: "var(--c-soft)" }} />
          <Area dataKey="score" stroke="var(--c-brand)" strokeWidth={2.5} fill="var(--c-brand)" fillOpacity={0.1} dot={{ r: 4, fill: "var(--c-sheet)", stroke: "var(--c-brand)", strokeWidth: 2.5, fillOpacity: 1 }} activeDot={{ r: 5 }} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
