"""
Check that the app can connect to the Postgres database.

Run from backend/ with:  uv run python -m scripts.check_db
"""

# create_engine makes the connection manager. text() marks a string as SQL.
from sqlalchemy import create_engine, text

# Our settings class, which reads DATABASE_URL from .env.
from app.config import Settings

# Step 1: load the settings.
settings = Settings()

# Step 2: stop early if no database URL is configured.
if settings.database_url is None:
    print("DATABASE_URL is not set. Add it to the .env file in the repo root.")
    raise SystemExit(1)

# Step 3: create the engine (this does not connect yet).
engine = create_engine(settings.database_url)

# Step 4: open a connection, run SELECT 1, and print the result.
with engine.connect() as conn:
    result = conn.execute(text("SELECT 1")).scalar()
    print("Connected! SELECT 1 returned:", result)
