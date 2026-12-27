"""Tests for check_database in app.database. They don't need a real database."""

from app.database import check_database


def test_no_database_url_is_not_configured():
    """Check that having no database address gives "not_configured", not an error."""
    assert check_database(None) == "not_configured"


def test_wrong_address_is_unreachable():
    """Check that an address where no database runs gives "unreachable".

    The app should report the problem instead of crashing.
    """
    # Nothing listens on port 1, so this connection always fails.
    url = "postgresql+psycopg://user:pass@127.0.0.1:1/nothing?connect_timeout=2"
    assert check_database(url) == "unreachable"
