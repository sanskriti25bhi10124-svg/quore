import os
import secrets
import threading
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO
import queue_logic as q
from db import connect, init_db

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")

PASSWORD = os.environ.get("STAFF_PASSWORD", "qure123")  # set your own before deploying
sessions = set()
paused = False
lock = threading.Lock()
init_db()

def changed():
    socketio.emit("update")  # every open screen reloads its data

def is_staff():
    return request.headers.get("Authorization", "") in sessions

def body():
    return request.get_json(silent=True) or {}

@app.before_request
def guard():
    if request.path.startswith("/api/staff") and request.method != "OPTIONS" and not is_staff():
        return jsonify(error="Please log in"), 401

@app.errorhandler(ValueError)
def bad_request(e):
    return jsonify(error=str(e)), 400

@app.get("/api/health")
def health():
    return jsonify(status="ok")

@app.post("/api/login")
def login():
    if body().get("password") != PASSWORD:
        return jsonify(error="Wrong password"), 401
    key = secrets.token_hex(16)
    sessions.add(key)
    return jsonify(key=key)

@app.post("/api/join")
def join():
    name = str(body().get("name", "")).strip()[:40]
    if not name:
        raise ValueError("Enter your name")
    with lock, connect() as con:
        token = q.add_patient(con, name)
    changed()
    return jsonify(token=token)

@app.get("/api/ticket/<int:token>")
def ticket(token):
    with connect() as con:
        data = q.ticket(con, token)
    if not data:
        return jsonify(error="No ticket with that number today"), 404
    return jsonify(**data, paused=paused)

@app.get("/api/display")
def display():
    with connect() as con:
        cur = q.current(con)
        nxt = [p["token"] for p in q.patients(con) if p["status"] == "waiting"][:5]
    return jsonify(current=cur and cur["token"], next=nxt, paused=paused)

@app.get("/api/staff/queue")
def staff_queue():
    with connect() as con:
        return jsonify(patients=q.patients(con), stats=q.stats(con), paused=paused)

@app.post("/api/staff/<action>")
def staff_action(action):
    global paused
    with lock, connect() as con:
        if action == "pause":
            paused = not paused
        elif action == "call":
            if paused:
                raise ValueError("Resume the queue first")
            q.call_next(con)
        elif action == "demo":
            for name in ["Asha", "Ravi", "Meena", "Kabir", "Farah"]:
                q.add_patient(con, name + " (demo)")
        elif action == "reset":
            con.execute("DELETE FROM patients WHERE day=?", (q.today(),))
        else:
            q.change(con, body().get("token"), action)
    changed()
    return jsonify(ok=True)

if __name__ == "__main__":
    # 0.0.0.0 lets a phone on your Wi-Fi connect. Keep debug off with this.
    socketio.run(app, host="0.0.0.0", port=5000, allow_unsafe_werkzeug=True)
