from fastapi import FastAPI, Response

from app.config import Settings
from app.database import check_database

app = FastAPI()
settings = Settings()


@app.get("/api/v1/health")
def get_health(response: Response):
    database = check_database(settings.database_url)

    if database == "unreachable":
        response.status_code = 503
        return {"status": "error", "database": database}

    return {"status": "ok", "database": database}
