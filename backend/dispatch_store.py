"""Persistent dispatch store. Uses DATABASE_URL when it is Postgres, otherwise SQLite."""

from __future__ import annotations

import json
import os
import sqlite3
import threading
from typing import Any

_lock = threading.Lock()
_sqlite: sqlite3.Connection | None = None


def _sqlite_path() -> str:
    return os.environ.get("DISPATCH_DB_PATH", "").strip() or os.path.join(os.path.dirname(__file__), "dispatch.sqlite")


def connect():
    url = os.environ.get("DATABASE_URL", "").strip()
    if url.startswith("postgres"):
        import psycopg
        from psycopg.rows import dict_row

        return psycopg.connect(url, row_factory=dict_row)
    global _sqlite
    if _sqlite is None:
        _sqlite = sqlite3.connect(_sqlite_path(), check_same_thread=False)
        _sqlite.row_factory = sqlite3.Row
    return _sqlite


def _sql(query: str) -> str:
    if os.environ.get("DATABASE_URL", "").strip().startswith("postgres"):
        return query.replace("?", "%s")
    return query


def execute(query: str, params: tuple = ()) -> None:
    with _lock:
        conn = connect()
        conn.execute(_sql(query), params)
        conn.commit()


def fetchone(query: str, params: tuple = ()) -> dict[str, Any] | None:
    with _lock:
        conn = connect()
        row = conn.execute(_sql(query), params).fetchone()
    return dict(row) if row else None


def fetchall(query: str, params: tuple = ()) -> list[dict[str, Any]]:
    with _lock:
        conn = connect()
        rows = conn.execute(_sql(query), params).fetchall()
    return [dict(row) for row in rows]


def init_store() -> None:
    statements = [
        """CREATE TABLE IF NOT EXISTS drivers (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT NOT NULL,
            truck TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            status TEXT NOT NULL,
            failed_logins INTEGER NOT NULL DEFAULT 0,
            locked_until REAL NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        )""",
        """CREATE TABLE IF NOT EXISTS submissions (
            id TEXT PRIMARY KEY,
            driver_id TEXT,
            guest_name TEXT,
            unit TEXT,
            device_id TEXT,
            kind TEXT NOT NULL,
            subject TEXT NOT NULL,
            body TEXT,
            filename TEXT,
            mime TEXT,
            file_bytes BYTEA,
            send_result TEXT,
            created_at TEXT NOT NULL
        )""",
        """CREATE TABLE IF NOT EXISTS loads (
            id TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            driver_id TEXT,
            truck TEXT,
            trailer TEXT,
            attach_original INTEGER NOT NULL DEFAULT 0,
            filename TEXT,
            mime TEXT,
            file_bytes BYTEA,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        )""",
        """CREATE TABLE IF NOT EXISTS stop_events (
            id TEXT PRIMARY KEY,
            load_id TEXT NOT NULL,
            stop_index INTEGER NOT NULL,
            status TEXT NOT NULL,
            at TEXT NOT NULL
        )""",
        """CREATE TABLE IF NOT EXISTS push_subs (
            driver_id TEXT PRIMARY KEY,
            subscription TEXT NOT NULL
        )""",
    ]
    # SQLite uses BLOB, Postgres uses BYTEA. Normalize for SQLite.
    if not os.environ.get("DATABASE_URL", "").strip().startswith("postgres"):
        statements = [item.replace("BYTEA", "BLOB") for item in statements]
    with _lock:
        conn = connect()
        for statement in statements:
            conn.execute(statement)
        conn.commit()


def upsert_push(driver_id: str, subscription: str) -> None:
    if os.environ.get("DATABASE_URL", "").strip().startswith("postgres"):
        execute(
            "INSERT INTO push_subs (driver_id, subscription) VALUES (?, ?) ON CONFLICT (driver_id) DO UPDATE SET subscription = EXCLUDED.subscription",
            (driver_id, subscription),
        )
        return
    execute("INSERT OR REPLACE INTO push_subs (driver_id, subscription) VALUES (?, ?)", (driver_id, subscription))


def dumps(value: Any) -> str:
    return json.dumps(value)


def loads(value: str | None) -> Any:
    if not value:
        return None
    return json.loads(value)
