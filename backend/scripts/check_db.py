"""Check that the app can connect to the Postgres database.

Run from backend/ with:  uv run python -m scripts.check_db
"""

# create_engine makes the connection manager. text() marks a string as SQL.
from sqlalchemy import create_engine, text

# Our settings class, which reads DATABASE_URL from .env.
from app.config import Settings

settings = Settings()

if settings.database_url is None:
    print("DATABASE_URL is not set. Add it to the .env file in the repo root.")
    # Exit code 1 tells the terminal that the script failed.
    raise SystemExit(1)

# This doesn't connect yet. connect() below does.
engine = create_engine(settings.database_url)

# SELECT 1 is the smallest possible query. It only shows that the database
# answers. If connecting fails, the script stops with an error.
with engine.connect() as conn:
    result = conn.execute(text("SELECT 1")).scalar()
    print("Connected! SELECT 1 returned:", result)
