import time
from datetime import date

DEFAULT_MINUTES = 8

def now():
    return int(time.time() * 1000)  # milliseconds, same as JavaScript

def today():
    return date.today().isoformat()

def patients(con):
    """Today's patients in queue order."""
    return [dict(r) for r in con.execute(
        "SELECT * FROM patients WHERE day=? ORDER BY queuedAt, token", (today(),))]

def add_patient(con, name):
    token = con.execute(
        "SELECT COALESCE(MAX(token),0)+1 FROM patients WHERE day=?", (today(),)).fetchone()[0]
    t = now()
    con.execute("INSERT INTO patients (day,token,name,joinedAt,queuedAt) VALUES (?,?,?,?,?)",
                (today(), token, name, t, t))
    return token

def average_minutes(con):
    """Average of the last 5 visits, ignoring quick test clicks under 1 minute."""
    rows = con.execute(
        """SELECT finishedAt - calledAt FROM patients
           WHERE day=? AND status='done' AND finishedAt - calledAt >= 60000
           ORDER BY finishedAt DESC LIMIT 5""", (today(),)).fetchall()
    if not rows:
        return DEFAULT_MINUTES
    return sum(r[0] for r in rows) / len(rows) / 60000

def current(con):
    return next((p for p in patients(con) if p["status"] == "in consultation"), None)

def call_next(con):
    if current(con):
        raise ValueError("Mark the current patient done or skipped first")
    nxt = next((p for p in patients(con) if p["status"] == "waiting"), None)
    if not nxt:
        raise ValueError("Nobody is waiting")
    con.execute("UPDATE patients SET status='in consultation', calledAt=? WHERE id=?",
                (now(), nxt["id"]))

def change(con, token, action):
    # action: (status it must have now, SQL to apply)
    rules = {
        "done":   ("in consultation", "status='done', finishedAt=:t"),
        "skip":   ("in consultation", "status='skipped'"),
        "return": ("skipped", "status='waiting', queuedAt=:t, calledAt=NULL"),
    }
    if action not in rules:
        raise ValueError("Unknown action")
    needed, sets = rules[action]
    cur = con.execute(
        f"UPDATE patients SET {sets} WHERE day=:day AND token=:token AND status=:needed",
        {"t": now(), "day": today(), "token": token, "needed": needed})
    if cur.rowcount == 0:
        raise ValueError("That patient's status has already changed")

def ticket(con, token):
    everyone = patients(con)
    me = next((p for p in everyone if p["token"] == token), None)
    if not me:
        return None
    ahead = 0
    if me["status"] == "waiting":
        for p in everyone:
            if p["token"] == token:
                break
            if p["status"] == "waiting":
                ahead += 1
        if current(con):
            ahead += 1
    return {"token": token, "status": me["status"], "ahead": ahead,
            "waitMinutes": round(ahead * average_minutes(con))}

def stats(con):
    everyone = patients(con)
    count = lambda s: sum(p["status"] == s for p in everyone)
    return {"total": len(everyone), "waiting": count("waiting"), "done": count("done"),
            "skipped": count("skipped"), "avgMinutes": round(average_minutes(con), 1)}
