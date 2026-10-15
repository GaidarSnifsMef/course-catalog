# Scholars Guild Course Catalog

**Full Name:** Gaidar Timirbaev
**Group:** IT-2304
**Lab Number:** Lab 5

## Run the application

Start the backend first in the separate `course-catalog-api` project:

```bash
source .venv/bin/activate
fastapi dev main.py
```

Then, in this project:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The API documentation is at [http://localhost:8000/docs](http://localhost:8000/docs).

## Environment variables

Create `.env.local` in the project root:

```env
API_URL=http://localhost:8000
NEXT_PUBLIC_API_URL=http://localhost:8000
```

`API_URL` is used only by Server Components. `NEXT_PUBLIC_API_URL` is intentionally available to browser code for the filter, likes, and enrollment form; it must not contain a secret.

## Lab 5 integration

The course list and details are fetched from FastAPI with `cache: "no-store"`, so pages use fresh backend data. The client-only filter uses SWR; the like button posts directly to the API; the enrollment form posts JSON and displays the API validation message.

`generateStaticParams` was removed from the course page because course data now belongs to the backend and must not be frozen during a frontend build. This also lets `npm run build` pass while the backend is unavailable. A like POST is a simple cross-origin request because it has no body or non-simple headers. Enrollment sends JSON with `Content-Type: application/json`, so the browser first performs a CORS preflight.

## Breakage journal

### Breakage 1 Remove CORS middleware

- What I did: removed the `app.add_middleware(CORSMiddleware, ...)` block.
- Console: `blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present`.
- Network: filter GET and like POST are CORS errors; enrollment OPTIONS is `405`, so its POST is not sent. Server-rendered `/courses` still works.
- Cause: no response grants the browser origin permission.
- How I found it: steps 3 and 4 — the header is absent and the preflight is `405`.

### Breakage 2 Trailing slash in the allowed origin

- What I did: changed `http://localhost:3000` to `http://localhost:3000/`.
- Console: `blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present`.
- Network: GET and like are CORS errors; enrollment OPTIONS is `400` and the POST is not sent.
- Cause: an origin cannot include a trailing slash, so it does not exactly match the page origin.
- How I found it: step 3 — the allow-origin value did not match character for character.

### Breakage 3 Remove allowed methods

- What I did: removed `allow_methods=["*"]`.
- Console: `Response to preflight request doesn't pass access control check: It does not have HTTP ok status`.
- Network: filter GET and like POST work; enrollment OPTIONS is `400`, and its POST is not sent.
- Cause: FastAPI allows GET by default, but the preflight requests POST.
- How I found it: step 4 — OPTIONS has the origin header but rejects the method.

### Breakage 4 Open the frontend through 127 0 0 1

- What I did: opened `http://127.0.0.1:3000/filter` after temporarily adding `allowedDevOrigins: ["127.0.0.1"]` to Next.js config.
- Console: `blocked by CORS policy` for a request from `http://127.0.0.1:3000`.
- Network: courses GET is a CORS error although FastAPI logs `200`.
- Cause: `localhost` and `127.0.0.1` are different origins, and only localhost is allowed.
- How I found it: step 3 — the response has no matching allow-origin header.

### Breakage 5 Backend Python error

- What I did: changed `p["offset"]` to the misspelled `p["ofset"]` in `list_courses`.
- Console: the browser reports a missing CORS header, but `/courses` also shows the error boundary.
- Network: GET `/courses` is `500`; likes and enrollments still work.
- Cause: the backend raised `KeyError: 'ofset'`, not a CORS configuration issue.
- How I found it: steps 2 and 5 — the FastAPI terminal shows status `500` and the Python traceback.
