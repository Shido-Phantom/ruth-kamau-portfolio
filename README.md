# Ruth Kamau — Portfolio

Personal portfolio built from `Ruth_Kamau_CV (2).docx`. All content lives in **`db.json`**, the single database for the site.

```
Portfolio/
├── db.json        # profile, stats, skills, experience, education, + contact messages
├── backend/       # Flask + Marshmallow API that reads/writes db.json
└── frontend/      # React (JSX) + Vite, Bootstrap 5, Tailwind (tw- prefix), Bootstrap Icons
```

## Run it

**Backend** (Python 3.12+):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe run.py          # http://127.0.0.1:5000
```

**Frontend** (Node 20+), in a second terminal:

```powershell
cd frontend
npm install
npm run dev                                # http://localhost:5173 (proxies /api to Flask)
```

For production, run `npm run build` and Flask serves `frontend/dist` at http://127.0.0.1:5000.

Set `DB_PATH` to point the API at a different database file, for example a scratch copy while testing.

## Deploying on Netlify

Everything is configured in `netlify.toml`, so no terminal is needed.

**One-time setup:**
1. In Netlify, go to **Add new site → Import an existing project → GitHub** and pick `Shido-Phantom/ruth-kamau-portfolio`.
2. Leave the build settings as they are; Netlify reads them from `netlify.toml`. Click **Deploy**.
3. Under **Site configuration → Forms**, click **Enable form detection**, then trigger a new deploy (**Deploys → Trigger deploy**). Contact messages will then appear under **Forms → contact**.
4. Optional: under **Forms → Form notifications**, add an email notification so each new message is emailed to you.

**After that,** every push to `main` deploys automatically. Netlify runs the frontend tests first and publishes only if they pass. Pull requests get their own preview URL.

**How it works without Flask:**

| Feature | Netlify | Local (Flask) |
|---|---|---|
| Portfolio data | Built from `db.json` into `/data/portfolio.json`; `/api/portfolio` is rewritten to it | `GET /api/portfolio` |
| CV download | Copied to `/cv/Ruth_Kamau_CV.docx`; `/api/cv` is rewritten to it | `GET /api/cv` |
| Contact form | **Netlify Forms** (`VITE_CONTACT_MODE=netlify`), with spam filtering via the `website` honeypot | `POST /api/messages`, saved to `db.json` |

To change the content, edit `db.json` and push; Netlify rebuilds the site.

## CI

`.github/workflows/ci.yml` runs on every push and pull request:
- the backend tests (pytest), and
- the frontend tests and build, once for each contact mode (`api` and `netlify`).

## API

| Method | Path             | Description                                                        |
|--------|------------------|--------------------------------------------------------------------|
| GET    | `/api/health`    | Liveness check                                                     |
| GET    | `/api/portfolio` | Everything in `db.json` except `messages`                          |
| GET    | `/api/cv`        | Downloads `Ruth_Kamau_CV (2).docx` as `Ruth_Kamau_CV.docx`         |
| POST   | `/api/messages`  | Contact form: validated by Marshmallow, appended to `db.json`     |

`db.json` is validated against a Marshmallow schema at startup, so a malformed edit fails fast. Writes are atomic: the API writes a temp file, then swaps it in, under a lock. Reads are cached and re-parsed only when the file's modification time changes.

## Editing content

Edit `db.json` directly. The API picks up changes on the next request, with no restart needed. Each experience needs `mode` set to `remote` or `onsite`, dates in `YYYY` or `YYYY-MM` form, and an `impact` list (it can be empty). Icons are [Bootstrap Icons](https://icons.getbootstrap.com/) class names, for example `bi-airplane`.

**Images:** all images live in `frontend/public/images/`, and `db.json` refers to them as `/images/...` paths.
- Photos are CC0 or public domain. The 3D icons are Microsoft Fluent Emoji (MIT). Sources and licences are in `frontend/public/images/CREDITS.md`.
- Every image needs `alt` text, and the backend refuses to start if a path is invalid.
- **Ruth's headshot:** save a square photo (about 800×800) as `frontend/public/images/ruth.webp`, then set `"photo": { "src": "/images/ruth.webp", "alt": "Ruth Kamau" }` in `profile`. Until then the hero shows her initials. Never use a stock face in its place.
- **Social preview:** `frontend/public/og-image.jpg` (1200×630). Once the site has a domain, change `og:image` in `frontend/index.html` to the full `https://…/og-image.jpg` URL, because some platforms ignore relative paths.

**Testimonials:** the section stays hidden until `testimonials` has entries. Add only real, permission-granted quotes:

```json
{ "id": "jane-doe", "quote": "Ruth ran my calendar flawlessly…", "name": "Jane Doe", "role": "CEO", "company": "Acme Ltd" }
```

## Design

- **Palette:** black → luminous green → gold.
  - **Light mode:** the page sits on a soft mint → ivory → champagne gradient. Ruth's name runs black `#050505` → green `#14d272` → gold `#c9a227`.
  - **Dark mode:** true black with green and gold glows. The name gradient starts from pale mint instead of black so it stays visible.
  - **Buttons and active filters:** a green → gold gradient fill that slides on hover.
  - **Contact section and footer:** always use the black band.
- **Type:** Playfair Display for headings and Inter for body text, both self-hosted through Fontsource.
- **Motion:** sections rise in and their children follow one after another. Timeline items slide in, skill chips pop in, and icons "bop" with a spring bounce on hover. Cards lift with a gold spotlight border that follows the cursor. Buttons shine on hover, and the hero card tilts toward the cursor inside a spinning gold border. The roles under the name rotate, and the tools strip scrolls continuously.
- **Reduced motion:** every animation is switched off when the visitor's system asks for reduced motion.

## Tests

```powershell
cd backend;  .\.venv\Scripts\python.exe -m pytest     # 47 tests
cd frontend; npm test                                  # 59 tests
```

## Performance notes

- **Skill search**: the index is built once, in O(N). Each search is a single O(N) pass over lowercase strings computed in advance, debounced at 150 ms. An empty query returns a cached result in O(1).
- **Experience filters**: roles are sorted into buckets in a `Map` once. Switching filters is an O(1) lookup, and dates and durations are worked out once per role.
- **Scroll effects**: one `requestAnimationFrame` per frame writes `transform` straight to the DOM, so scrolling never re-renders React. Page height is measured only on resize.
- **Active nav and reveal-on-scroll**: one shared `IntersectionObserver` each, with no scroll listeners. Revealed elements are unobserved.
- **Counters**: animated with `requestAnimationFrame` by writing `textContent` directly.
- **Spotlight hover**: one delegated `pointermove` listener for the whole page. Each frame does one `closest()` lookup and two CSS-variable writes.
- **Hero tilt and rotating roles**: driven by `requestAnimationFrame` and timers that write straight to the DOM, with no React state.
- **Local clock**: ticks once per minute, aligned to the minute boundary. `Intl.DateTimeFormat` objects are cached per time zone.
- **Tools marquee**: pure CSS, with the list duplicated so the loop is seamless and the copy hidden from screen readers.
- **Re-renders**: sections are wrapped in `React.memo`, so toggling the theme doesn't re-render them.
