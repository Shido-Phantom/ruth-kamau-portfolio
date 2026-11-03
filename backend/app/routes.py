from pathlib import Path

from flask import Blueprint, abort, current_app, jsonify, request, send_file
from marshmallow import ValidationError

from .schemas import MessageSchema

api = Blueprint("api", __name__, url_prefix="/api")
message_schema = MessageSchema()


@api.get("/health")
def health():
    return jsonify(status="ok")


@api.get("/portfolio")
def portfolio():
    return jsonify(current_app.extensions["store"].public())


@api.get("/cv")
def download_cv():
    path = Path(current_app.config["CV_PATH"])
    if not path.is_file():
        abort(404, description="CV not available.")
    return send_file(path, as_attachment=True, download_name="Ruth_Kamau_CV.docx")


@api.post("/messages")
def create_message():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(errors={"_body": ["Send a JSON object."]}), 400
    try:
        data = message_schema.load(payload)
    except ValidationError as err:
        return jsonify(errors=err.messages), 422

    # Honeypot: bots fill the hidden "website" field; pretend success without storing.
    if data.pop("website"):
        return jsonify(status="received"), 201

    record = current_app.extensions["store"].add_message(data)
    return jsonify(status="received", id=record["id"]), 201
