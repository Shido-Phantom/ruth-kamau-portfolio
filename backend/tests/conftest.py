import json
import shutil
import sys
from pathlib import Path

import pytest

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

from app import ROOT, create_app  # noqa: E402

REAL_DB = ROOT / "db.json"


@pytest.fixture
def db_path(tmp_path):
    path = tmp_path / "db.json"
    shutil.copy(REAL_DB, path)
    return path


@pytest.fixture
def app(db_path, tmp_path):
    return create_app({"TESTING": True, "DB_PATH": db_path, "FRONTEND_DIST": tmp_path / "no-dist"})


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def read_db(db_path):
    return lambda: json.loads(db_path.read_text(encoding="utf-8"))


@pytest.fixture
def valid_message():
    return {
        "name": "Jane Recruiter",
        "email": "jane@example.com",
        "subject": "Remote EA role",
        "message": "Hi Ruth, we'd love to talk about an executive assistant role.",
    }
