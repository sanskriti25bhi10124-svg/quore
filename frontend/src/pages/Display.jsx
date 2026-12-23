import { useLive } from "../api";

export default function Display() {
  const { data } = useLive("display");
  if (!data) return <main className="board">Loading…</main>;

  return (
    <main className="board">
      <h2>{data.paused ? "Queue paused" : "Now seeing"}</h2>
      <div className="now num" aria-live="polite">{data.current ?? "–"}</div>
      <div className="next">
        Next {data.next.length ? data.next.map((t) => <span key={t}>{t}</span>) : "nobody waiting"}
      </div>
    </main>
  );
}
