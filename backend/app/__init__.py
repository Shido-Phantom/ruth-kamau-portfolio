from pathlib import Path

from flask import Flask, abort, jsonify, request, send_from_directory
from werkzeug.exceptions import HTTPException

from .routes import api
from .schemas import validate_db
from .store import JsonStore

ROOT = Path(__file__).resolve().parents[2]


def create_app(config=None):
    app = Flask(__name__, static_folder=None)
    app.config.update(
        DB_PATH=ROOT / "db.json",
        CV_PATH=ROOT / "Ruth_Kamau_CV (2).docx",
        FRONTEND_DIST=ROOT / "frontend" / "dist",
        MAX_CONTENT_LENGTH=16 * 1024,
    )
    app.json.sort_keys = False
    if config:
        app.config.update(config)

    store = JsonStore(app.config["DB_PATH"], validator=validate_db)
    store.public()  # fail fast if db.json is missing or invalid
    app.extensions["store"] = store
    app.register_blueprint(api)

    @app.errorhandler(HTTPException)
    def http_error(err):
        if request.path.startswith("/api/"):
            return jsonify(errors={"_request": [err.description]}), err.code
        return err

    dist = Path(app.config["FRONTEND_DIST"])

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def frontend(path):
        if path == "api" or path.startswith("api/"):
            abort(404)
        if not (dist / "index.html").is_file():
            return jsonify(message="Frontend not built. Run `npm run build` in frontend/."), 404
        if path and (dist / path).is_file():
            return send_from_directory(dist, path)
        return send_from_directory(dist, "index.html")

    return app
