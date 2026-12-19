import json

import pytest
from marshmallow import ValidationError

from app import create_app
from app.schemas import validate_db
from conftest import REAL_DB


def test_real_db_json_matches_schema():
    validate_db(json.loads(REAL_DB.read_text(encoding="utf-8")))


def test_db_json_holds_cv_content():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    assert data["profile"]["name"] == "Ruth Kamau"
    assert data["profile"]["email"] == "ruthwk2@gmail.com"
    assert [e["company"] for e in data["experience"]] == [
        "Freelance, International Clients",
        "Mövenpick Resort & Spa Dead Sea",
        "Freelance, International Clients",
        "Honey & Dough Gourmet Cafe",
        "Freelance, Online Retail",
        "Courtyard by Marriott Hotel",
    ]
    assert sum(len(g["items"]) for g in data["skills"]) == 36
    assert len(data["education"]) == 3


def test_db_json_holds_portfolio_sections():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    assert len(data["services"]) == 6
    assert len(data["process"]) == 4
    assert len(data["differentiators"]) == 4
    assert {t["name"] for t in data["tools"]} >= {"Microsoft 365", "Google Workspace", "QuickBooks", "Notion"}
    assert all(e["impact"] for e in data["experience"])
    assert data["profile"]["timeZone"] == "Africa/Nairobi"


def _image_paths(data):
    profile = data["profile"]
    yield profile["workSetupImage"]["src"]
    if profile["photo"]:
        yield profile["photo"]["src"]
    for service in data["services"]:
        yield service["image"]["src"]
        yield service["icon3d"]
    for place in data["places"]:
        yield place["image"]["src"]
    for sample in data["samples"]["items"]:
        yield sample["image"]["src"]
        yield sample["pdf"]


def test_every_referenced_image_exists_in_frontend_public():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    public = REAL_DB.parent / "frontend" / "public"
    missing = [p for p in _image_paths(data) if not (public / p.lstrip("/")).is_file()]
    assert missing == []


def test_every_image_has_alt_text_and_no_stock_headshot():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    assert data["profile"]["photo"] is None
    images = [data["profile"]["workSetupImage"], *(s["image"] for s in data["services"]), *(p["image"] for p in data["places"])]
    assert all(img["alt"].strip() for img in images)


def test_work_samples_are_complete():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    items = data["samples"]["items"]
    assert len(items) == 8
    assert [s["number"] for s in items] == [f"{n:02d}" for n in range(1, 9)]
    assert all(s["scenario"] and s["built"] and s["result"] and s["image"]["alt"] for s in items)


def test_places_match_on_site_experience_countries():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    onsite = {e["country"] for e in data["experience"] if e["mode"] == "onsite"}
    assert {p["country"] for p in data["places"]} == onsite


def test_ids_are_unique_per_collection():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    for key in ("stats", "differentiators", "services", "skills", "experience", "places", "process", "education", "testimonials"):
        ids = [item["id"] for item in data[key]]
        assert len(ids) == len(set(ids)), key


def test_experience_is_newest_first_and_periods_ordered():
    exp = json.loads(REAL_DB.read_text(encoding="utf-8"))["experience"]
    starts = [e["start"] for e in exp]
    assert starts == sorted(starts, reverse=True)
    assert all(e["start"] <= e["end"] for e in exp)


@pytest.mark.parametrize(
    "mutate",
    [
        lambda d: d.pop("profile"),
        lambda d: d["experience"][0].update(mode="hybrid"),
        lambda d: d["experience"][0].update(start="03/2023"),
        lambda d: d["profile"].update(email="not-an-email"),
        lambda d: d["skills"][0].update(items=[]),
        lambda d: d["stats"][0].update(icon="fa-star"),
        lambda d: d.pop("services"),
        lambda d: d["experience"][0].pop("impact"),
        lambda d: d["profile"].update(roles=[]),
        lambda d: d["testimonials"].append({"quote": "Great"}),
        lambda d: d["services"][0]["image"].update(src="https://example.com/x.jpg"),
        lambda d: d["services"][0]["image"].update(alt=""),
        lambda d: d["services"][0].update(icon3d="/images/../db.json"),
        lambda d: d["profile"].update(photo={"src": "/images/me.webp"}),
        lambda d: d.pop("places"),
    ],
)
def test_invalid_db_is_rejected_at_startup(db_path, tmp_path, mutate):
    data = json.loads(db_path.read_text(encoding="utf-8"))
    mutate(data)
    db_path.write_text(json.dumps(data), encoding="utf-8")
    with pytest.raises(ValidationError):
        create_app({"DB_PATH": db_path, "FRONTEND_DIST": tmp_path})
