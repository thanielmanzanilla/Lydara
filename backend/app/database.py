from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError


def check_database(database_url: str | None) -> str:
    """Return "ok", "unreachable" or "not_configured"."""
    if database_url is None:
        return "not_configured"

    try:
        engine = create_engine(database_url)
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return "ok"
    except SQLAlchemyError:
        return "unreachable"
