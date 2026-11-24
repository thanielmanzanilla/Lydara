"""
Application settings, read from environment variables and the .env file.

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
    """
    The configuration for Lydara.

    Each field below can be set with an environment variable of the same name,
    in uppercase. For example, the field app_mode is set by APP_MODE.
    """

    # Also read values from the .env file in the repo root.
    # extra="ignore" skips variables in .env that aren't fields here,
    # like POSTGRES_PASSWORD (which only Docker uses).
    model_config = SettingsConfigDict(env_file=ROOT_ENV_FILE, extra="ignore")

    # The field's name is app_mode, and the matching environment variable is APP_MODE.
    # Literal["local", "demo", "test"] means only these exact strings are accepted:
    #   local: my laptop, with live data and my real transactions
    #   demo:  the public AWS site, with fake sample data
    #   test:  automated tests and CI, with fake data
    # Anything else raises a ValidationError when Settings() is created.
    #
    # The default is "demo", the safest mode. If nobody sets APP_MODE, the app uses
    # fake data and never calls live providers, which could break their license
    # terms if it ran on the public demo.
    app_mode: Literal["local", "demo", "test"] = "demo"

    # How to connect to Postgres. Format:
    # postgresql+psycopg://user:pw@localhost:5432/lydara.
    # None means "no database configured", so tests and CI still work without one.
    database_url: str | None = None
