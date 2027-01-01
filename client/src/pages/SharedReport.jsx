import { Link, useParams } from "react-router-dom";
import ReportView from "../components/ReportView";
import { Loading, Logo, Problem } from "../components/ui";
import { fetchShared } from "../lib/api";
import { useLoad } from "../lib/hooks";

/** A report opened from a public link. No account is needed. */
export default function SharedReport() {
  const { shareId } = useParams();
  const { data, error } = useLoad(fetchShared, shareId);
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-8">
      <header className="flex min-h-20 items-center justify-between"><Logo /><Link className="btn-plain" to="/">Try PrepWise</Link></header>
      <main className="grid gap-8 pt-4">{error ? <Problem message={error} /> : data ? <ReportView session={data.session} /> : <Loading label="Opening the report" />}</main>
    </div>
  );
}
