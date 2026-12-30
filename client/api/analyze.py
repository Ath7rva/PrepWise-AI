"""Answer analysis service.

Measures how an interview answer is delivered: length, sentence length, filler words
and whether it contains a concrete example.
The Express API calls this for every session and stores the result next to the AI evaluation.
"""
import json
import re
from http.server import BaseHTTPRequestHandler

MAX_BODY = 60_000
MAX_ANSWERS = 8

WORD = re.compile(r"[a-z0-9][a-z0-9'+#.]*", re.IGNORECASE)
FILLERS = ("um", "uh", "er", "basically", "actually", "literally", "you know", "i mean", "kind of", "sort of", "and stuff")
EXAMPLE = re.compile(
    r"\b(for example|for instance|such as|in my (last |previous |final year )?(project|internship|role|app|team))\b"
    r"|\bI (built|designed|implemented|fixed|reduced|improved|led|wrote|created|used|tested|migrated)\b"
    r"|\b\d+(\.\d+)?\s?(%|percent|ms|seconds|minutes|users|requests)",
    re.IGNORECASE,
)


def _words(text):
    return [word.strip(".'").lower() for word in WORD.findall(text) if word.strip(".'")]


def analyze(answer):
    words = _words(answer)
    if not words:
        return None
    sentences = [part for part in re.split(r"[.!?]+(?:\s|$)", answer) if part.strip()]
    spoken = " " + " ".join(words) + " "
    fillers = {filler: spoken.count(f" {filler} ") for filler in FILLERS}
    fillers = {filler: count for filler, count in fillers.items() if count}

    return {
        "wordCount": len(words),
        "averageSentenceLength": round(len(words) / max(1, len(sentences))),
        "fillerCount": sum(fillers.values()),
        "fillers": list(fillers),
        "hasExample": bool(EXAMPLE.search(answer)),
    }


class handler(BaseHTTPRequestHandler):
    """Vercel Python function: POST {"answers": [{"answer"}]}."""

    def _reply(self, status, body):
        payload = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length <= MAX_BODY:
                return self._reply(413, {"message": "Request body is empty or too large."})
            answers = json.loads(self.rfile.read(length))["answers"]
            if not isinstance(answers, list) or not 0 < len(answers) <= MAX_ANSWERS:
                raise ValueError
            results = [analyze(str(item["answer"])) for item in answers]
        except (ValueError, KeyError, TypeError):
            return self._reply(400, {"message": "Send a list of one to eight answers."})
        self._reply(200, {"results": results})
