import { scoreColor } from "../lib/format";

/** A score out of 100 as a ring. */
export function ScoreRing({ score, size = 168, onStage = false, label = "out of 100" }) {
  const radius = 52;
  const length = 2 * Math.PI * radius;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`Score ${score} out of 100`}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="8" className={onStage ? "stroke-stage-line" : "stroke-line"} />
        <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="8" strokeLinecap="round" stroke="currentColor" strokeDasharray={`${(length * score) / 100} ${length}`} className={onStage ? "text-voice" : scoreColor(score)} />
      </svg>
      <div className="text-center" aria-hidden="true">
        <b className="block font-bold tabular-nums" style={{ fontSize: size * 0.29, lineHeight: 1 }}>{score}</b>
        {size >= 120 && <span className={`text-sm ${onStage ? "text-stage-soft" : "text-soft"}`}>{label}</span>}
      </div>
    </div>
  );
}

/** Four skills on four axes. */
export function SkillRadar({ skills, onStage = false }) {
  const centre = { x: 150, y: 105 };
  const reach = 76;
  const at = (index, value) => {
    const angle = (Math.PI * 2 * index) / skills.length - Math.PI / 2;
    return [centre.x + (Math.cos(angle) * reach * value) / 100, centre.y + (Math.sin(angle) * reach * value) / 100];
  };
  const outline = (value) => skills.map((_, index) => at(index, value).join(",")).join(" ");
  const grid = onStage ? "stroke-stage-line" : "stroke-line";
  const places = [{ x: 150, y: 14, anchor: "middle" }, { x: 232, y: 102, anchor: "start" }, { x: 150, y: 202, anchor: "middle" }, { x: 68, y: 102, anchor: "end" }];
  return (
    <svg viewBox="-32 0 364 212" className="w-full" role="img" aria-label={skills.map(({ label, value }) => `${label} ${value}`).join(", ")}>
      {[25, 50, 75, 100].map((value) => <polygon key={value} points={outline(value)} fill="none" className={grid} />)}
      {skills.map((skill, index) => <line key={skill.label} x1={centre.x} y1={centre.y} x2={at(index, 100)[0]} y2={at(index, 100)[1]} className={grid} />)}
      <polygon points={skills.map(({ value }, index) => at(index, value).join(",")).join(" ")} className={onStage ? "fill-voice/25 stroke-voice" : "fill-brand/15 stroke-brand"} strokeWidth="2.5" strokeLinejoin="round" />
      {skills.map(({ label, value }, index) => <circle key={label} cx={at(index, value)[0]} cy={at(index, value)[1]} r="4" className={onStage ? "fill-voice" : "fill-brand"} />)}
      {skills.map(({ label, value }, index) => {
        const { x, y, anchor } = places[index];
        const side = index % 2 === 1;
        return (
          <text key={label} x={x} y={y} textAnchor={anchor} fontSize="13" className={onStage ? "fill-stage-soft" : "fill-soft"}>
            {side ? <><tspan x={x}>{label.split(" ")[0]}</tspan>{label.includes(" ") && <tspan x={x} dy="15">{label.split(" ")[1]}</tspan>}<tspan x={x} dy="17" fontWeight="700" className={onStage ? "fill-white" : "fill-ink"}>{value}</tspan></>
              : <>{label} <tspan fontWeight="700" className={onStage ? "fill-white" : "fill-ink"}>{value}</tspan></>}
          </text>
        );
      })}
    </svg>
  );
}
