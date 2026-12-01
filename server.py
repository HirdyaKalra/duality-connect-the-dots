
"""Zero-dependency HTTP + Live Room sync server for Duality: Connect the Dots."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import random
import string
import sys
import threading
import time
from urllib.parse import urlparse


ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOMS = {}
ROOMS_LOCK = threading.Lock()
ROOM_TTL_SECONDS = 60 * 60 * 6  # 6 hours


def _prune_expired_rooms():
    now = time.time()
    expired = [
        code
        for code, data in ROOMS.items()
        if now - data["updatedAt"] > ROOM_TTL_SECONDS
    ]
    for code in expired:
        del ROOMS[code]


def _generate_room_code():
    alphabet = string.ascii_uppercase.replace("O", "").replace("I", "")
    while True:
        code = "".join(random.choices(alphabet, k=4))
        if code not in ROOMS:
            return code


class DualityHandler(SimpleHTTPRequestHandler):

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    # CORS support for frontend hosted separately (Vercel)
    def end_headers(self):
        origin = self.headers.get("Origin")

        allowed_origins = {
            "http://localhost:8000",
            "http://127.0.0.1:8000",
        }

        frontend_origin = os.environ.get("FRONTEND_ORIGIN")

        if frontend_origin:
            allowed_origins.add(frontend_origin.rstrip("/"))

        if origin in allowed_origins:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
            self.send_header(
                "Access-Control-Allow-Methods",
                "GET, POST, PUT, OPTIONS"
            )
            self.send_header(
                "Access-Control-Allow-Headers",
                "Content-Type"
            )

        super().end_headers()

    # Handle browser CORS preflight requests
    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def log_message(self, format, *args):
        # Keep console output concise and clean
        sys.stdout.write(
            "[Duality] %s - %s\n"
            % (self.address_string(), format % args)
        )

    def _send_json(self, status_code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header(
            "Content-Type",
            "application/json; charset=utf-8"
        )
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))

        if length <= 0 or length > 256 * 1024:
            return None

        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)

        if parsed.path == "/api/health":
            self._send_json(200, {"ok": True})
            return

        if parsed.path.startswith("/api/rooms/"):
            code = (
                parsed.path
                .split("/api/rooms/", 1)[1]
                .strip("/")
                .upper()
            )

            with ROOMS_LOCK:
                _prune_expired_rooms()
                room = ROOMS.get(code)

            if not room:
                self._send_json(404, {"error": "Room not found"})
                return

            self._send_json(200, {"room": room})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)

        if parsed.path != "/api/rooms":
            self._send_json(404, {"error": "Unknown endpoint"})
            return

        try:
            payload = self._read_json_body() or {}
        except (ValueError, UnicodeDecodeError):
            self._send_json(400, {"error": "Invalid JSON body"})
            return

        with ROOMS_LOCK:
            _prune_expired_rooms()
            code = _generate_room_code()
            now = time.time()

            room = {
                "code": code,
                "status": payload.get("status", "answering"),
                "p1Name": payload.get("p1Name", "Player 1"),
                "p2Name": payload.get("p2Name", "Player 2"),
                "difficulty": payload.get("difficulty", "easy"),
                "designId": payload.get("designId", "fox"),
                "mysteryMode": bool(
                    payload.get("mysteryMode", False)
                ),
                "pack": payload.get("pack", "all"),
                "qaPairs": payload.get("qaPairs", []),
                "guessState": payload.get("guessState", None),
                "updatedAt": now,
            }

            ROOMS[code] = room

        self._send_json(201, {"code": code, "room": room})

    def do_PUT(self):
        parsed = urlparse(self.path)

        if not parsed.path.startswith("/api/rooms/"):
            self._send_json(404, {"error": "Unknown endpoint"})
            return

        code = (
            parsed.path
            .split("/api/rooms/", 1)[1]
            .strip("/")
            .upper()
        )

        try:
            payload = self._read_json_body()
        except (ValueError, UnicodeDecodeError):
            self._send_json(400, {"error": "Invalid JSON body"})
            return

        if payload is None:
            self._send_json(400, {"error": "Empty body"})
            return

        with ROOMS_LOCK:
            room = ROOMS.get(code)

            if not room:
                self._send_json(404, {"error": "Room not found"})
                return

            for field in (
                "status",
                "p1Name",
                "p2Name",
                "difficulty",
                "designId",
                "mysteryMode",
                "pack",
                "qaPairs",
                "guessState",
            ):
                if field in payload:
                    room[field] = payload[field]

            room["updatedAt"] = time.time()

        self._send_json(200, {"room": room})


def run_server(host="0.0.0.0", port=8000):
    server = ThreadingHTTPServer((host, port), DualityHandler)

    print(f"Duality server running at http://localhost:{port}")
    print("Press Ctrl+C to stop.")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Duality server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    run_server(port=port)
