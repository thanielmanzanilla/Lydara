# 2. Use Vite instead of Next.js

**Status:** Accepted

## Context
Lydara needs a React frontend. It already has a Python backend that
handles the data and the math.

## Decision
Use React with Vite.

## Consequences
- Good: it builds to plain files, which are cheap to host on S3.
- Good: there's only one backend to maintain.
- Bad: pages aren't rendered on a server, so search engines and the
  first load may be a bit worse.
