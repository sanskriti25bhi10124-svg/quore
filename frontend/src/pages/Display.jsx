import { useLive } from "../api";

export default function Display() {
  const { data } = useLive("display");
  if (!data) return <main>Loading…</main>;

  return (
    <main className="board">
      <p>{data.paused ? "Queue paused" : "Now seeing"}</p>
      <div className="now" aria-live="polite">{data.current ?? "–"}</div>
      <p>Next: {data.next.join(",  ") || "nobody waiting"}</p>
    </main>
  );
}
