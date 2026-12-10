"""Local preview: serves the site and /api/humanize on http://localhost:8765

    pip install -r requirements.txt
    export ANTHROPIC_API_KEY=...      # or: ant auth login
    python3 server.py

HUMANIZER_MOCK=1 python3 server.py   -> fake answers, no API calls (for testing the page only)
"""
import importlib.util
import json
import os
import random
import time
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("humanize_api", os.path.join(ROOT, "api", "humanize.py"))
api = importlib.util.module_from_spec(spec)
spec.loader.exec_module(api)


def mock(text, tone):
    time.sleep(4)  # feel like a real call
    sents = [s for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s]
    out, bd = [], []
    for s in sents:
        new = re.sub(r"^(Additionally|Moreover|Furthermore|Ultimately|However), ", "", s)
        new = new.replace(" — ", ", ").replace("pivotal", "big").replace("leverage", "use")
        if random.random() < 0.3 and len(new.split()) > 12:
            a, _, b = new.partition(", ")
            new = a + ". " + (b[:1].upper() + b[1:] if b else "")
        out.append(new)
        bd.append({"original": s, "skeleton": random.choice(["claim", "transition + claim", "claim + triad"]),
                   "tells": random.sample(["stock transition", "even length", "triad", "inflated word"], random.randint(0, 2)),
                   "rebuilt": new, "move": "mock rewrite"})
    random.shuffle(out[1:-1]) if len(out) > 3 and random.random() < 0.5 else None
    return 200, {"breakdown": bd, "final_text": " ".join(out), "voice": api.voice_card(tone), "model": "mock"}


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def do_POST(self):
        if self.path != "/api/humanize":
            self.send_error(404)
            return
        n = int(self.headers.get("content-length") or 0)
        try:
            body = json.loads(self.rfile.read(min(n, 64000)) or b"{}")
        except json.JSONDecodeError:
            body = {}
        fn = mock if os.environ.get("HUMANIZER_MOCK") == "1" else api.humanize
        status, payload = fn(body.get("text", ""), body.get("tone", "match"))
        out = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(out)))
        self.end_headers()
        self.wfile.write(out)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8765))
    print(f"http://localhost:{port}")
    ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
