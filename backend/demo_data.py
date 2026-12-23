"""Made-up visits for demo mode. No real people, no medical information."""
import queue_logic as q

MIN = 60_000
FINISHED = [("Aarav", 9), ("Diya", 6), ("Kabir", 12), ("Meera", 7), ("Rohan", 5),
            ("Isha", 10), ("Vikram", 8), ("Nisha", 11), ("Arjun", 6), ("Farah", 9)]
WAITING = ["Ravi", "Sana", "Dev", "Pooja", "Imran", "Tara"]

def seed(con):
    now, day = q.now(), q.today()
    token = con.execute("SELECT COALESCE(MAX(token),0) FROM patients WHERE day=?", (day,)).fetchone()[0]

    def add(name, status, queued, called=None, finished=None):
        nonlocal token
        token += 1
        con.execute("""INSERT INTO patients
            (day,token,name,status,joinedAt,queuedAt,calledAt,finishedAt) VALUES (?,?,?,?,?,?,?,?)""",
            (day, token, name + " (demo)", status, queued, queued, called, finished))

    busy = q.current(con)
    end = now - 15 * MIN
    visits = []
    for name, minutes in reversed(FINISHED):  # work backwards from recent to old
        visits.append((name, end - minutes * MIN, end))
        end -= (minutes + 1) * MIN
    for name, start, finish in reversed(visits):
        add(name, "done", start - 10 * MIN, start, finish)
    add("Neha", "skipped", now - 30 * MIN, now - 12 * MIN)
    if not busy:
        add("Karan", "in consultation", now - 25 * MIN, now - 4 * MIN)
    for i, name in enumerate(WAITING):
        add(name, "waiting", now + i)
