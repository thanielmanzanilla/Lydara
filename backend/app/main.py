"""Creates the FastAPI app and defines its endpoints (the URLs it answers)."""

from fastapi import FastAPI, Response

from app.config import Settings
from app.database import check_database
from app.modules.tools.router import router as tools_router

app = FastAPI()
# Loaded at startup, so a wrong setting stops the app right away.
settings = Settings()

app.include_router(tools_router)


@app.get("/api/v1/health")
def get_health(response: Response):
    """Report whether the app and its database are working.

    Args:
        response: The reply FastAPI will send. It's only used here to change the
            status code.

    Returns:
        A dictionary that FastAPI sends as JSON. "status" is "ok" or "error".
        "database" is "ok", "unreachable" or "not_configured". The HTTP status
        code is 200 when status is "ok" and 503 when it's "error".
    """
    database = check_database(settings.database_url)

    # "not_configured" isn't an error, because tests and CI run without a database.
    if database == "unreachable":
        response.status_code = 503
        return {"status": "error", "database": database}

    return {"status": "ok", "database": database}
