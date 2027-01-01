import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Loading, Problem } from "../components/ui";
import { problems } from "../data/problems";
import { fetchPractice } from "../lib/api";
import { useLoad } from "../lib/hooks";

const levels = { Easy: "text-pass", Medium: "text-warn", Hard: "text-pen" };

export default function Coding() {
  const { data, error, retry } = useLoad(fetchPractice);
  if (error) return <Problem message={error} onRetry={retry} />;
  if (!data) return <Loading label="Loading problems" />;
  const solved = problems.filter(({ id }) => data.coding[id]?.solved).length;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1>Coding</h1><p className="mt-1.5 text-soft">Write JavaScript or Python, run the tests and get your code reviewed.</p></div>
        <p><b className="display text-4xl">{solved}</b> <span className="text-soft">of {problems.length} solved</span></p>
      </div>
      <ul className="rows">
        {problems.map((problem) => {
          const status = data.coding[problem.id];
          return (
            <li key={problem.id}>
              <Link to={`/coding/${problem.id}`} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-x-4 py-3.5 hover:bg-mist sm:grid-cols-[1.5rem_1.6fr_1fr_6rem_7rem] sm:px-2">
                <span className={`grid size-6 place-items-center rounded-full ${status?.solved ? "bg-pass text-sheet" : "border-2 border-line"}`}>{status?.solved && <Check size={15} strokeWidth={3} aria-label="Solved" />}</span>
                <b className="text-lg font-medium">{problem.title}</b>
                <span className="text-soft max-sm:hidden">{problem.topic}</span>
                <span className={`font-medium ${levels[problem.level]}`}>{problem.level}</span>
                <span className="text-right text-soft max-sm:hidden">{status ? `Score ${status.score}` : "Not tried"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
