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

**Testimonials:** the section stays hidden until `testimonials` has entries. Add only real, permission-granted quotes:

```json
{ "id": "jane-doe", "quote": "Ruth ran my calendar flawlessly…", "name": "Jane Doe", "role": "CEO", "company": "Acme Ltd" }
```

## Design

- **Palette:** royal violet `#3b2a8c` and gold `#b8892a` on ivory in light mode. In dark mode, gold `#e5c36a` is the primary colour on midnight navy `#060a1c`. The contact section and footer always use the dark navy band.
- **Type:** Playfair Display for headings and Inter for body text, both self-hosted through Fontsource.
- **Motion:** sections rise in and their children follow one after another. Timeline items slide in, skill chips pop in, and icons "bop" with a spring bounce on hover. Cards lift with a gold spotlight border that follows the cursor. Buttons shine on hover, and the hero card tilts toward the cursor inside a spinning gold border. The roles under the name rotate, and the tools strip scrolls continuously.
- **Reduced motion:** every animation is switched off when the visitor's system asks for reduced motion.

## Tests

```powershell
cd backend;  .\.venv\Scripts\python.exe -m pytest     # 39 tests
cd frontend; npm test                                  # 50 tests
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
