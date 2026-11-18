import pytest
from pydantic import ValidationError

from app.config import Settings


def test_app_mode_defaults_to_demo(monkeypatch):
    monkeypatch.delenv(
        "APP_MODE", raising=False
    )  # set up: make sure APP_MODE isn't set
    settings = Settings()  # do: read the settings
    assert settings.app_mode == "demo"  # check: the default is used


def test_app_mode_reads_environment(monkeypatch):
    monkeypatch.setenv("APP_MODE", "local")
    assert Settings().app_mode == "local"


def test_invalid_app_mode_is_rejected(monkeypatch):
    monkeypatch.setenv("APP_MODE", "BANANA")
    with pytest.raises(ValidationError):
        Settings()
