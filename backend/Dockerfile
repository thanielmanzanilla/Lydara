# Start from a small Linux image that already has Python 3.13 and uv.
FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim

# Work inside /app from here on, like running "cd /app".
WORKDIR /app

# Copy only the package lists first, then install the packages.
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev

# Copy our code.
COPY app ./app

# The command that runs when the container starts.
CMD ["uv", "run", "--no-dev", "fastapi", "run", "--port", "8000"]
