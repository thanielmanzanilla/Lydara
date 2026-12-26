from app.database import check_database


def test_no_database_url_is_not_configured():
    assert check_database(None) == "not_configured"


def test_wrong_address_is_unreachable():
    # Nothing listens on port 1, so this connection always fails.
    url = "postgresql+psycopg://user:pass@127.0.0.1:1/nothing?connect_timeout=2"
    assert check_database(url) == "unreachable"
