import sqlite3
from contextlib import contextmanager

@contextmanager
def connect():
    con = sqlite3.connect("qure.db")
    con.row_factory = sqlite3.Row
    try:
        with con:  # commits, or rolls back on error
            yield con
    finally:
        con.close()

def init_db():
    with connect() as con:
        con.execute("""
            CREATE TABLE IF NOT EXISTS patients (
                id INTEGER PRIMARY KEY,
                day TEXT NOT NULL,
                token INTEGER NOT NULL,
                name TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'waiting'
                    CHECK (status IN ('waiting','in consultation','done','skipped')),
                joinedAt INTEGER NOT NULL,
                queuedAt INTEGER NOT NULL,
                calledAt INTEGER,
                finishedAt INTEGER,
                UNIQUE (day, token)
            )""")
