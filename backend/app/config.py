"""
Application settings, read from environment variables.

Settings are created once at startup. If a value is missing it falls back to
a default, and if a value is invalid the app refuses to start.
"""

# Literal is a type that allows only specific values.
from typing import Literal

# BaseSettings is a pydantic class that fills its fields from environment variables.
from pydantic_settings import BaseSettings

"""
The configuration for Lydara.

Each field below can be set with an environment variable of the same name,
in uppercase. For example, the field app_mode is set by APP_MODE.
"""


class Settings(BaseSettings):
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
