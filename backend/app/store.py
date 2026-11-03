import json
import os
import tempfile
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path

PRIVATE_COLLECTIONS = frozenset({"messages"})


class JsonStore:
    """db.json-backed store; reads are cached and only re-parsed when the file's mtime changes."""

    def __init__(self, path, validator=None):
        self.path = Path(path)
        self._validator = validator
        self._lock = threading.RLock()
        self._data = None
        self._public = None
        self._mtime = None

    def _refresh(self):
        mtime = self.path.stat().st_mtime_ns
        if mtime == self._mtime:
            return
        with self.path.open(encoding="utf-8") as fh:
            data = json.load(fh)
        if self._validator:
            self._validator(data)
        self._data = data
        self._public = {k: v for k, v in data.items() if k not in PRIVATE_COLLECTIONS}
        self._mtime = mtime

    def public(self):
        with self._lock:
            self._refresh()
            return self._public

    def add_message(self, message):
        with self._lock:
            self._refresh()
            record = {
                "id": uuid.uuid4().hex,
                **message,
                "createdAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            }
            data = {**self._data, "messages": [*self._data.get("messages", []), record]}
            self._write(data)
            return record

    def _write(self, data):
        fd, tmp = tempfile.mkstemp(dir=self.path.parent, prefix=".db-", suffix=".json")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as fh:
                json.dump(data, fh, ensure_ascii=False, indent=2)
                fh.write("\n")
            os.replace(tmp, self.path)
        except BaseException:
            Path(tmp).unlink(missing_ok=True)
            raise
        self._mtime = None
        self._refresh()
