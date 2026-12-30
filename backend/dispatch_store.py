"""Persistent dispatch store. DATABASE_URL must be Postgres when set. SQLite is local only."""

from __future__ import annotations

import json
import os
import sqlite3
import threading
from contextlib import contextmanager
from typing import Any, Iterator

_lock = threading.Lock()
_sqlite: sqlite3.Connection | None = None


def _database_url() -> str:
    return os.environ.get("DATABASE_URL", "").strip()


def using_postgres() -> bool:
    url = _database_url().lower()
    return url.startswith("postgres://") or url.startswith("postgresql://")


def store_kind() -> str:
    if _database_url():
        return "postgres" if using_postgres() else "misconfigured"
    return "sqlite"


def _sqlite_path() -> str:
    return os.environ.get("DISPATCH_DB_PATH", "").strip() or os.path.join(os.path.dirname(__file__), "dispatch.sqlite")


def _postgres_url() -> str:
    url = _database_url()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]
    return url


@contextmanager
def connection() -> Iterator[Any]:
    url = _database_url()
    if url:
        if not using_postgres():
            raise RuntimeError("DATABASE_URL is set but is not Postgres")
        import psycopg
        from psycopg.rows import dict_row

        # Neon pooler uses transaction pooling, so prepared statements must stay off.
        conn = psycopg.connect(_postgres_url(), row_factory=dict_row, prepare_threshold=None, connect_timeout=15)
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
        return

    global _sqlite
    if _sqlite is None:
        _sqlite = sqlite3.connect(_sqlite_path(), check_same_thread=False)
        _sqlite.row_factory = sqlite3.Row
    yield _sqlite
    _sqlite.commit()


def _sql(query: str) -> str:
    if using_postgres():
        return query.replace("?", "%s")
    return query


def execute(query: str, params: tuple = ()) -> None:
    with _lock:
        with connection() as conn:
            conn.execute(_sql(query), params)


def fetchone(query: str, params: tuple = ()) -> dict[str, Any] | None:
    with _lock:
        with connection() as conn:
            row = conn.execute(_sql(query), params).fetchone()
    return dict(row) if row else None


def fetchall(query: str, params: tuple = ()) -> list[dict[str, Any]]:
    with _lock:
        with connection() as conn:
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
            locked_until DOUBLE PRECISION NOT NULL DEFAULT 0,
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
        """CREATE TABLE IF NOT EXISTS fuel_plans (
            id TEXT PRIMARY KEY,
            trip_id TEXT,
            load_ref TEXT,
            unit TEXT,
            driver_id TEXT,
            driver_email TEXT,
            title TEXT NOT NULL,
            valid_date TEXT NOT NULL,
            route_summary TEXT,
            advice TEXT,
            stops TEXT NOT NULL,
            message_text TEXT,
            created_at TEXT NOT NULL
        )""",
    ]
    if not using_postgres():
        if _database_url():
            raise RuntimeError("DATABASE_URL is set but is not Postgres")
        statements = [item.replace("BYTEA", "BLOB").replace("DOUBLE PRECISION", "REAL") for item in statements]
    with _lock:
        with connection() as conn:
            for statement in statements:
                conn.execute(statement)


def upsert_push(driver_id: str, subscription: str) -> None:
    if using_postgres():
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
