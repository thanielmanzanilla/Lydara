"""Checks whether the app can reach its Postgres database."""

from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError


def check_database(database_url: str | None) -> str:
    """Check whether the database answers.

    Args:
        database_url: The address of the database, in the format
            postgresql+psycopg://user:password@localhost:5432/lydara.
            None means no database is set up.

    Returns:
        One of these words:
            "ok": the database answered.
            "unreachable": connecting failed, for example because the address
                or password is wrong.
            "not_configured": database_url is None.
    """
    if database_url is None:
        return "not_configured"

    try:
        # create_engine doesn't connect yet. connect() does.
        engine = create_engine(database_url)
        with engine.connect() as conn:
            # The smallest possible query, just to see if the database answers.
            conn.execute(text("SELECT 1"))
        return "ok"
    except SQLAlchemyError:
        return "unreachable"
