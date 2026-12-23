import { useState } from "react";
import { api } from "../api";

export default function Join() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function join(e) {
    e.preventDefault();
    try {
      const { token } = await api("join", { name });
      window.location.href = `/ticket/${token}`;
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="phone">
      <h1>Qure</h1>
      <p>Take a token and follow your place in line from your phone.</p>
      <form className="card" onSubmit={join}>
        <label htmlFor="name">Your first name</label>
        <input id="name" value={name} maxLength={40} required
          onChange={(e) => setName(e.target.value)} />
        <button>Get my token</button>
        {error && <p className="error">{error}</p>}
      </form>
      <p className="muted">We only ask for your name.</p>
    </main>
  );
}
