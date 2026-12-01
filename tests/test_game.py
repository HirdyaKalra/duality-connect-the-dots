import http.client
import json
import os
import re
import threading
import unittest
from http.server import ThreadingHTTPServer

import server


ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class StaticIntegrityTests(unittest.TestCase):
    def _read(self, rel_path):
        with open(os.path.join(ROOT_DIR, rel_path), "r", encoding="utf-8") as fh:
            return fh.read()

    def test_all_dom_ids_referenced_in_app_exist_in_html(self):
        html = self._read("index.html")
        app_js = self._read(os.path.join("src", "app.js"))

        html_ids = set(re.findall(r'id="([^"]+)"', html))
        referenced_ids = set(re.findall(r'\$\(\s*[\'"]([^\'"]+)[\'"]\s*\)', app_js))
        referenced_ids.update(
            re.findall(r"showScreen\(\s*['\"]([^'\"]+)['\"]\s*\)", app_js)
        )

        missing = referenced_ids - html_ids
        self.assertEqual(missing, set(), f"Missing DOM IDs in index.html: {missing}")

    def test_designs_have_exact_dot_counts_and_valid_bounds(self):
        designs_js = self._read(os.path.join("src", "data", "designs.js"))

        design_ids = re.findall(r"id:\s*'([a-z_]+)'", designs_js)
        self.assertEqual(len(design_ids), 6)

        expected_counts = {"easy": 8, "medium": 12, "hard": 16}
        for diff, expected_len in expected_counts.items():
            blocks = re.findall(
                rf"{diff}:\s*\[\s*((?:\[\d+,\s*\d+\][\s,]*)+)\]",
                designs_js,
            )
            self.assertEqual(
                len(blocks),
                6,
                f"Expected 6 '{diff}' dot arrays, found {len(blocks)}",
            )
            for idx, block in enumerate(blocks):
                coords = re.findall(r"\[(\d+),\s*(\d+)\]", block)
                self.assertEqual(
                    len(coords),
                    expected_len,
                    f"Design #{idx} '{diff}' expected {expected_len} dots, got {len(coords)}",
                )
                for x_str, y_str in coords:
                    x, y = int(x_str), int(y_str)
                    self.assertTrue(0 <= x <= 400, f"x out of bounds: {x}")
                    self.assertTrue(0 <= y <= 400, f"y out of bounds: {y}")

    def test_question_bank_counts_and_unique_ids(self):
        questions_js = self._read(os.path.join("src", "data", "questions.js"))
        ids = re.findall(r"id:\s*'([^']+)'", questions_js)
        self.assertEqual(len(ids), len(set(ids)), "Duplicate question IDs found")

        diffs = re.findall(r"difficulty:\s*'(easy|medium|hard)'", questions_js)
        counts = {d: diffs.count(d) for d in ("easy", "medium", "hard")}
        self.assertGreaterEqual(counts["easy"], 16)
        self.assertGreaterEqual(counts["medium"], 16)
        self.assertGreaterEqual(counts["hard"], 16)


class ServerApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server.ROOMS.clear()
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.DualityHandler)
        cls.port = cls.httpd.server_address[1]
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def _request(self, method, path, body=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        headers = {}
        payload = None
        if body is not None:
            payload = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        conn.request(method, path, body=payload, headers=headers)
        res = conn.getresponse()
        raw = res.read().decode("utf-8")
        conn.close()
        return res.status, res.getheader("Content-Type", ""), raw

    def test_health_and_static_index(self):
        status, _, raw = self._request("GET", "/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(raw), {"ok": True})

        status, ctype, html = self._request("GET", "/index.html")
        self.assertEqual(status, 200)
        self.assertIn("text/html", ctype)
        self.assertIn("DUALITY", html)

    def test_room_lifecycle(self):
        status, _, raw = self._request(
            "POST",
            "/api/rooms",
            {
                "p1Name": "Alex",
                "p2Name": "Sam",
                "difficulty": "medium",
                "designId": "hearts",
            },
        )
        self.assertEqual(status, 201)
        created = json.loads(raw)
        code = created["code"]
        self.assertEqual(len(code), 4)
        self.assertEqual(created["room"]["status"], "answering")

        # Update room with answers
        status, _, raw = self._request(
            "PUT",
            f"/api/rooms/{code}",
            {
                "status": "ready",
                "qaPairs": [{"question": {"id": "m1"}, "answerIndex": 2}],
            },
        )
        self.assertEqual(status, 200)
        updated = json.loads(raw)["room"]
        self.assertEqual(updated["status"], "ready")
        self.assertEqual(len(updated["qaPairs"]), 1)

        # Fetch room as guest
        status, _, raw = self._request("GET", f"/api/rooms/{code}")
        self.assertEqual(status, 200)
        fetched = json.loads(raw)["room"]
        self.assertEqual(fetched["p1Name"], "Alex")
        self.assertEqual(fetched["designId"], "hearts")

        # Non-existent room returns 404
        status, _, _ = self._request("GET", "/api/rooms/ZZZZ")
        self.assertEqual(status, 404)


if __name__ == "__main__":
    unittest.main()
