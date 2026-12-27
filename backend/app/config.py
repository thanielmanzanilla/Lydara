"""Application settings, read from environment variables and the .env file.

Settings are created once at startup. If a value is missing it falls back to
a default, and if a value is invalid the app refuses to start.
"""

# Path handles file paths in a way that works on Windows, macOS and Linux.
from pathlib import Path

# Literal is a type that allows only specific values.
from typing import Literal

# BaseSettings fills its fields from environment variables.
# SettingsConfigDict holds options for how BaseSettings behaves.
from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/app/config.py -> parents[2] is the repo root, where .env lives.
ROOT_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    """The settings for Lydara.

    Each field can be set with an environment variable of the same name, in
    uppercase. For example, APP_MODE sets app_mode. Creating Settings raises a
    ValidationError if a value isn't allowed.

    Attributes:
        app_mode: Which mode the app runs in. Only these values are allowed:
            "local": my laptop, with live data and my real transactions.
            "demo": the public AWS site, with fake sample data.
            "test": automated tests and CI, with fake data.
        database_url: The address of the Postgres database, in the format
            postgresql+psycopg://user:password@localhost:5432/lydara.
            None means no database is set up.
    """

    # Also read values from the .env file in the repo root.
    # extra="ignore" skips variables in .env that aren't fields here,
    # like POSTGRES_PASSWORD (which only Docker uses).
    model_config = SettingsConfigDict(env_file=ROOT_ENV_FILE, extra="ignore")

    # The default is "demo", the safest mode. If nobody sets APP_MODE, the app uses
    # fake data and never calls live providers, which could break their license
    # terms if it ran on the public demo.
    app_mode: Literal["local", "demo", "test"] = "demo"

    # The default is None so tests and CI still work without a database.
    database_url: str | None = None
