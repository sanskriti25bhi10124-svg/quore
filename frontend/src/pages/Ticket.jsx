import { useLive } from "../api";

export default function Ticket({ token }) {
  const { data, error } = useLive(`ticket/${token}`);
  if (error) return <main><p className="error">{error.message}</p><a href="/">Join the queue</a></main>;
  if (!data) return <main>Loading…</main>;

  const message = {
    waiting: `${data.ahead} ahead of you, about ${data.waitMinutes} min`,
    "in consultation": "It's your turn. Please go in.",
    done: "Your visit is complete.",
    skipped: "You missed your call. Tell the front desk you're back.",
  }[data.status];

  return (
    <main>
      <p>Your token</p>
      <div className="ticket">{data.token}</div>
      <h2>{message}</h2>
      {data.paused && <p className="notice">The queue is paused for a moment.</p>}
    </main>
  );
}
