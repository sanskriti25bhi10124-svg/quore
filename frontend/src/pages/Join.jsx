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
    <main>
      <h1>Qure</h1>
      <p>Join the queue and wait wherever you're comfortable.</p>
      <form onSubmit={join}>
        <label htmlFor="name">Your first name</label>
        <input id="name" value={name} maxLength={40} required
          onChange={(e) => setName(e.target.value)} />
        <button>Get my token</button>
      </form>
      {error && <p className="error">{error}</p>}
    </main>
  );
}
