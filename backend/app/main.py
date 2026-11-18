"""
The Lydara API application.
"""

# FastAPI is the web framework. The class is what we use to create the app.
from fastapi import FastAPI

# Create the application object. The server (uvicorn) looks for the name "app"
# to know what to run.
app = FastAPI()

"""
Report that the API is running.

Servers and load balancers call this endpoint to check that the app is
alive. It returns a small JSON object.
"""


# The decorator registers the function below as the handler for GET requests
# to the path /health.
@app.get("/health")
def get_health():
    """
    Report that the API is running.

    Servers and load balancers call this endpoint to check that the app is
    alive. It returns a small JSON object.
    """
    # Return a Python dict. FastAPI converts it to JSON: {"status": "ok"}.
    return {"status": "ok"}
