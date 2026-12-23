import { useLive } from "../api";

export default function Ticket({ token }) {
  const { data, error } = useLive(`ticket/${token}`);
  if (error) return <main className="phone"><p className="error">{error.message}</p><a href="/">Join the queue</a></main>;
  if (!data) return <main className="phone">Loading…</main>;

  const message = {
    waiting: data.ahead === 0
      ? "You're next."
      : `${data.ahead} ahead of you, about ${data.waitMinutes} min`,
    "in consultation": "It's your turn. Please go in.",
    done: "Your visit is complete.",
    skipped: "You missed your call. Tell the front desk you're back.",
  }[data.status];

  return (
    <main className="phone">
      <h2>Your token</h2>
      <div className="ticket" aria-live="polite">
        <div className="num">{data.token}</div>
        <div className="stub">{message}</div>
      </div>
      {data.paused && <p className="card">The queue is paused for a moment.</p>}
      <p className="muted">This page updates by itself.</p>
    </main>
  );
}
