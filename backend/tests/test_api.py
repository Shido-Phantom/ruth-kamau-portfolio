import json
import os
import threading


def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.get_json() == {"status": "ok"}


def test_portfolio_returns_public_collections_only(client):
    res = client.get("/api/portfolio")
    assert res.status_code == 200
    body = res.get_json()
    assert set(body) == {
        "profile", "stats", "differentiators", "services", "tools", "skills",
        "experience", "places", "process", "education", "testimonials", "packages",
        "samples",
    }
    assert body["profile"]["name"] == "Ruth Kamau"
    assert len(body["experience"]) == 6


def test_portfolio_never_leaks_messages(client, valid_message):
    client.post("/api/messages", json=valid_message)
    body = client.get("/api/portfolio").get_json()
    assert "messages" not in body
    assert valid_message["email"] not in json.dumps(body)


def test_portfolio_picks_up_external_edits(client, db_path):
    data = json.loads(db_path.read_text(encoding="utf-8"))
    data["profile"]["title"] = "Executive Assistant"
    db_path.write_text(json.dumps(data), encoding="utf-8")
    stat = db_path.stat()
    os.utime(db_path, ns=(stat.st_atime_ns, stat.st_mtime_ns + 1_000_000))
    assert client.get("/api/portfolio").get_json()["profile"]["title"] == "Executive Assistant"


def test_create_message_persists_to_db_json(client, valid_message, read_db):
    res = client.post("/api/messages", json=valid_message)
    assert res.status_code == 201
    body = res.get_json()
    assert body["status"] == "received"

    messages = read_db()["messages"]
    assert len(messages) == 1
    stored = messages[0]
    assert stored["id"] == body["id"]
    assert stored["email"] == valid_message["email"]
    assert stored["createdAt"].endswith("+00:00")
    assert "website" not in stored


def test_create_message_keeps_other_collections_intact(client, valid_message, read_db):
    before = read_db()
    client.post("/api/messages", json=valid_message)
    after = read_db()
    assert {k: v for k, v in after.items() if k != "messages"} == {k: v for k, v in before.items() if k != "messages"}


def test_message_fields_are_trimmed(client, valid_message, read_db):
    payload = {**valid_message, "name": "  Jane  ", "email": " jane@example.com "}
    assert client.post("/api/messages", json=payload).status_code == 201
    stored = read_db()["messages"][0]
    assert stored["name"] == "Jane"
    assert stored["email"] == "jane@example.com"


def test_subject_is_optional(client, valid_message, read_db):
    payload = {k: v for k, v in valid_message.items() if k != "subject"}
    assert client.post("/api/messages", json=payload).status_code == 201
    assert read_db()["messages"][0]["subject"] == ""


def test_missing_fields_return_422(client, read_db):
    res = client.post("/api/messages", json={})
    assert res.status_code == 422
    assert set(res.get_json()["errors"]) == {"name", "email", "message"}
    assert read_db()["messages"] == []


def test_invalid_email_returns_422(client, valid_message):
    res = client.post("/api/messages", json={**valid_message, "email": "nope"})
    assert res.status_code == 422
    assert "email" in res.get_json()["errors"]


def test_short_message_returns_422(client, valid_message):
    res = client.post("/api/messages", json={**valid_message, "message": "hi"})
    assert res.status_code == 422
    assert "message" in res.get_json()["errors"]


def test_whitespace_only_name_is_rejected(client, valid_message):
    res = client.post("/api/messages", json={**valid_message, "name": "    "})
    assert res.status_code == 422
    assert "name" in res.get_json()["errors"]


def test_unknown_fields_are_rejected(client, valid_message):
    res = client.post("/api/messages", json={**valid_message, "admin": True})
    assert res.status_code == 422
    assert "admin" in res.get_json()["errors"]


def test_non_json_body_returns_400(client):
    res = client.post("/api/messages", data="name=x", content_type="text/plain")
    assert res.status_code == 400


def test_json_array_body_returns_400(client):
    assert client.post("/api/messages", json=["x"]).status_code == 400


def test_oversized_body_returns_413(client, valid_message):
    res = client.post("/api/messages", json={**valid_message, "message": "x" * 20_000})
    assert res.status_code == 413
    assert "errors" in res.get_json()


def test_honeypot_submission_is_not_stored(client, valid_message, read_db):
    res = client.post("/api/messages", json={**valid_message, "website": "http://spam.example"})
    assert res.status_code == 201
    assert read_db()["messages"] == []


def test_concurrent_messages_are_all_persisted(client, app, valid_message, read_db):
    def send(i):
        with app.test_client() as c:
            assert c.post("/api/messages", json={**valid_message, "name": f"Sender {i}"}).status_code == 201

    threads = [threading.Thread(target=send, args=(i,)) for i in range(20)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    names = {m["name"] for m in read_db()["messages"]}
    assert names == {f"Sender {i}" for i in range(20)}


def test_cv_downloads_as_named_attachment(client):
    from conftest import ROOT

    res = client.get("/api/cv")
    assert res.status_code == 200
    assert "attachment" in res.headers["Content-Disposition"]
    assert "Ruth_Kamau_CV.docx" in res.headers["Content-Disposition"]
    assert res.data == (ROOT / "Ruth_Kamau_CV.docx").read_bytes()


def test_cv_missing_returns_json_404(db_path, tmp_path):
    from app import create_app

    client = create_app({"DB_PATH": db_path, "FRONTEND_DIST": tmp_path, "CV_PATH": tmp_path / "nope.docx"}).test_client()
    res = client.get("/api/cv")
    assert res.status_code == 404
    assert res.get_json()["errors"]["_request"] == ["CV not available."]


def test_unknown_api_route_returns_json_404(client):
    res = client.get("/api/nope")
    assert res.status_code == 404
    assert "errors" in res.get_json()


def test_wrong_method_returns_json_405(client):
    res = client.delete("/api/portfolio")
    assert res.status_code == 405
    assert "errors" in res.get_json()


def test_frontend_route_without_build_explains(client):
    res = client.get("/")
    assert res.status_code == 404
    assert "npm run build" in res.get_json()["message"]


def test_frontend_serves_spa_when_built(db_path, tmp_path):
    from app import create_app

    dist = tmp_path / "dist"
    (dist / "assets").mkdir(parents=True)
    (dist / "index.html").write_text("<div id=root></div>", encoding="utf-8")
    (dist / "assets" / "app.js").write_text("console.log(1)", encoding="utf-8")
    client = create_app({"DB_PATH": db_path, "FRONTEND_DIST": dist}).test_client()

    assert b"root" in client.get("/").data
    assert b"console.log" in client.get("/assets/app.js").data
    assert b"root" in client.get("/some/client/route").data
    traversal = client.get("/..%2fdb.json")
    assert traversal.status_code == 404
    assert b"ruthwk2" not in traversal.data
