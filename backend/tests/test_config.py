"""
Tests for the Settings class in app.config.

Each test checks one behavior of Settings: the default mode, reading the mode
from the environment, and rejecting invalid modes.
"""

# pytest is the test runner. We need it here for pytest.raises.
import pytest

# ValidationError is the exception pydantic raises when a value is invalid.
from pydantic import ValidationError

# Settings is the class under test. It reads configuration from the environment
from app.config import Settings

"""
Check that APP_MODE falls back to "demo" when it isn't set.

"demo" is the safe default: fake data and no live Finnhub calls. If
someone forgets to set APP_MODE, the app ends up in the harmless mode.
"""


def test_app_mode_defaults_to_demo(monkeypatch):
    # monkeypatch is a pytest helper, passed in as a parameter. It changes the
    # environment for this test only, then restores it afterward.
    # delenv removes APP_MODE, so the test doesn't depend on the machine running it.
    # raising=False means "don't fail if it wasn't set in the first place".
    monkeypatch.delenv("APP_MODE", raising=False)

    # Create a Settings object. With no APP_MODE set, it uses the default value.
    settings = Settings()

    # assert means "this must be true". If it's false, the test fails.
    assert settings.app_mode == "demo"


"""
Check that Settings reads APP_MODE from the environment.

The value is "local", which differs from the default ("demo"). If the
variable were ignored, the default would come back and this test would fail.
"""


def test_app_mode_reads_environment(monkeypatch):
    # setenv sets APP_MODE to "local" for this test only.
    monkeypatch.setenv("APP_MODE", "local")
    # Create a Settings object and check that it picked up "local", not the default.
    assert Settings().app_mode == "local"


"""
Check that a value outside "local", "demo" and "test" is rejected.

A typo in APP_MODE should stop the app at startup with a clear error,
instead of letting it run in an unknown mode.
"""


def test_invalid_app_mode_is_rejected(monkeypatch):
    # BANANA is an obviously invalid mode. Any value outside the allowed list works.
    monkeypatch.setenv("APP_MODE", "BANANA")

    # pytest.raises means "the code inside this block must raise a ValidationError".
    # If it raises that error, the test passes. If it doesn't, the test fails.
    with pytest.raises(ValidationError):
        # Creating Settings reads the bad value and should raise the error.
        Settings()
