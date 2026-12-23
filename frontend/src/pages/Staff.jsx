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
    <main>
      <h1>Staff login</h1>
      <form onSubmit={login}>
        <label htmlFor="pw">Password</label>
        <input id="pw" type="password" value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <button>Log in</button>
      </form>
      {error && <p className="error">{error}</p>}
    </main>
  );
}

export default function Staff() {
  const { data, error } = useLive("staff/queue");
  const [message, setMessage] = useState("");

  if (error?.status === 401) return <Login />;
  if (!data) return <main>{error ? "Can't reach the server." : "Loading…"}</main>;

  const act = (action, token) =>
    api(`staff/${action}`, { token })
      .then(() => setMessage(""))
      .catch((e) => setMessage(e.message));
  const { stats } = data;

  return (
    <main className="wide">
      <h1>Front desk</h1>
      <p>
        {stats.total} today, {stats.waiting} waiting, {stats.done} done,
        {" "}{stats.skipped} skipped, {stats.avgMinutes} min average
      </p>
      <div className="row">
        <button onClick={() => act("call")}>Call next</button>
        <button className="quiet" onClick={() => act("pause")}>
          {data.paused ? "Resume queue" : "Pause queue"}
        </button>
        <button className="quiet" onClick={() => act("demo")}>Add demo patients</button>
        <button className="quiet" onClick={() => window.confirm("Delete today's queue?") && act("reset")}>
          Reset today
        </button>
      </div>
      {message && <p className="error">{message}</p>}
      {data.patients.length === 0 && <p>No patients yet.</p>}
      <ul>
        {data.patients.map((p) => (
          <li key={p.id}>
            <b>{p.token}</b>
            <span>{p.name}<small>{p.status}</small></span>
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
      <h2>Scan to join</h2>
      <QRCodeSVG value={window.location.origin} size={160} marginSize={2} />
    </main>
  );
}
