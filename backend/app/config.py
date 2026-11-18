from typing import Literal

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_mode: Literal["local", "demo", "test"] = "demo"
