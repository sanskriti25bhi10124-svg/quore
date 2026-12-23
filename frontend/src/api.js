import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";

const API = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;
const socket = io(API);

export async function api(path, body) {
  const res = await fetch(`${API}/api/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: sessionStorage.getItem("key") || "",
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status });
  return data;
}

// Loads data, then reloads whenever the server says something changed.
export function useLive(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    api(path)
      .then((d) => { setData(d); setError(null); })
      .catch(setError);
  }, [path]);

  useEffect(() => {
    load();
    socket.on("update", load);
    socket.on("connect", load);
    return () => {
      socket.off("update", load);
      socket.off("connect", load);
    };
  }, [load]);

  return { data, error };
}
