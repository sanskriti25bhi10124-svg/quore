import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { api, useLive } from "../api";

function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function login(e) {
    e.preventDefault();
    try {
      const { key } = await api("login", { password });
      sessionStorage.setItem("key", key);
      window.location.reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="phone">
      <h1>Staff login</h1>
      <form className="card" onSubmit={login}>
        <label htmlFor="pw">Password</label>
        <input id="pw" type="password" value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <button>Log in</button>
        {error && <p className="error">{error}</p>}
      </form>
    </main>
  );
}

const ORDER = { "in consultation": 0, waiting: 1, skipped: 2, done: 3 };

export default function Staff() {
  const { data, error } = useLive("staff/queue");
  const [message, setMessage] = useState("");

  if (error?.status === 401) return <Login />;
  if (!data) return <main className="desk">{error ? "Can't reach the server." : "Loading…"}</main>;

  const act = (action, token) =>
    api(`staff/${action}`, { token })
      .then(() => setMessage(""))
      .catch((e) => setMessage(e.message));
  const { stats, patients, paused } = data;
  const list = [...patients].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const tiles = [["Waiting", stats.waiting], ["Seen", stats.done],
    ["Skipped", stats.skipped], ["Avg. minutes", stats.avgMinutes]];

  return (
    <main className="desk">
      <div className="row">
        <h1 style={{ flex: 1 }}>Front desk</h1>
        <button onClick={() => act("call")} disabled={paused}>Call next</button>
        <button className="quiet" onClick={() => act("pause")}>{paused ? "Resume queue" : "Pause queue"}</button>
      </div>
      {message && <p className="error" role="alert">{message}</p>}
      <div className="stats">
        {tiles.map(([label, value]) => (
          <div className="card" key={label}><div className="num">{value}</div><span>{label}</span></div>
        ))}
      </div>
      <div className="cols">
        <section className="card">
          {list.length === 0 && <p>No patients yet. Add demo patients to try it out.</p>}
          <ul>
            {list.map((p) => (
              <li key={p.id}>
                <span className="num">{p.token}</span>
                <span className="name">{p.name}</span>
                <span className={`pill ${p.status.split(" ")[0]}`}>{p.status}</span>
                {p.status === "in consultation" && (
                  <>
                    <button onClick={() => act("done", p.token)}>Done</button>
                    <button className="quiet" onClick={() => act("skip", p.token)}>Skip</button>
                  </>
                )}
                {p.status === "skipped" && (
                  <button className="quiet" onClick={() => act("return", p.token)}>Returned</button>
                )}
              </li>
            ))}
          </ul>
        </section>
        <aside className="card side">
          <h2>Scan to join</h2>
          <QRCodeSVG value={window.location.origin} size={180} marginSize={2} />
          <a href="/display" target="_blank">Open waiting-room screen</a>
          <button className="quiet" onClick={() => act("demo")}>Add demo patients</button>
          <button className="quiet" onClick={() => window.confirm("Delete today's queue?") && act("reset")}>Reset today</button>
        </aside>
      </div>
    </main>
  );
}
