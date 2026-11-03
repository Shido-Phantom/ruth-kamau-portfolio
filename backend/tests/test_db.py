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
        "Mövenpick Resort & Spa Dead Sea",
        "Self-employed, International Clients",
        "Honey & Dough Gourmet Cafe",
        "AI Training Platforms (Freelance)",
        "Wataniya Airways",
        "Courtyard by Marriott Hotel",
    ]
    assert sum(len(g["items"]) for g in data["skills"]) == 31
    assert len(data["education"]) == 3


def test_db_json_holds_portfolio_sections():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    assert len(data["services"]) == 6
    assert len(data["process"]) == 4
    assert len(data["differentiators"]) == 4
    assert {t["name"] for t in data["tools"]} >= {"Microsoft 365", "Google Workspace", "QuickBooks", "SQL"}
    assert all(e["impact"] for e in data["experience"])
    assert data["profile"]["timeZone"] == "Africa/Nairobi"


def test_ids_are_unique_per_collection():
    data = json.loads(REAL_DB.read_text(encoding="utf-8"))
    for key in ("stats", "differentiators", "services", "skills", "experience", "process", "education", "testimonials"):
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
    ],
)
def test_invalid_db_is_rejected_at_startup(db_path, tmp_path, mutate):
    data = json.loads(db_path.read_text(encoding="utf-8"))
    mutate(data)
    db_path.write_text(json.dumps(data), encoding="utf-8")
    with pytest.raises(ValidationError):
        create_app({"DB_PATH": db_path, "FRONTEND_DIST": tmp_path})
