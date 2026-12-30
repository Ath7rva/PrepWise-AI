"""Answer analysis service.

Measures how an interview answer is delivered: length, sentence length, filler words,
coverage of the terms in the question, and whether it contains a concrete example.
The Express API calls this for every session and stores the result next to the AI evaluation.
"""
import json
import re
from http.server import BaseHTTPRequestHandler

MAX_BODY = 60_000
MAX_ANSWERS = 5

WORD = re.compile(r"[a-z0-9][a-z0-9'+#.]*", re.IGNORECASE)
FILLERS = ("um", "uh", "er", "basically", "actually", "literally", "you know", "i mean", "kind of", "sort of", "and stuff")
EXAMPLE = re.compile(
    r"\b(for example|for instance|such as|in my (last |previous |final year )?(project|internship|role|app|team))\b"
    r"|\bI (built|designed|implemented|fixed|reduced|improved|led|wrote|created|used|tested|migrated)\b"
    r"|\b\d+(\.\d+)?\s?(%|percent|ms|seconds|minutes|users|requests)",
    re.IGNORECASE,
)
STOPWORDS = frozenset(
    "a about after all also an and any are as at be been before being both but by can could describe did difference "
    "different do does each ensure example explain for from give had has have how i if imagine in into is it its like "
    "make me more most my need of on one or other our over should so some such tell than that the their them then there "
    "these they this those time to two up us use used using was way we were what when where which while who why will "
    "with within work would you your you're between handle approach".split()
)


def _words(text):
    return [word.strip(".'").lower() for word in WORD.findall(text) if word.strip(".'")]


def _stem(word):
    """Light stemming, so "components" matches "component" and "caching" matches "cache"."""
    for suffix in ("ing", "ies", "ed", "es", "s", "e"):
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            return word[: -len(suffix)]
    return word


def analyze(question, answer):
    words = _words(answer)
    if not words:
        return None
    sentences = [part for part in re.split(r"[.!?]+(?:\s|$)", answer) if part.strip()]
    spoken = " " + " ".join(words) + " "
    fillers = {filler: spoken.count(f" {filler} ") for filler in FILLERS}
    fillers = {filler: count for filler, count in fillers.items() if count}

    terms = list(dict.fromkeys(word for word in _words(question) if word not in STOPWORDS and len(word) > 2))
    said = {_stem(word) for word in words}
    covered = [term for term in terms if _stem(term) in said]
    return {
        "wordCount": len(words),
        "averageSentenceLength": round(len(words) / max(1, len(sentences))),
        "fillerCount": sum(fillers.values()),
        "fillers": list(fillers),
        "termsCovered": len(covered),
        "termsTotal": len(terms),
        "hasExample": bool(EXAMPLE.search(answer)),
    }


class handler(BaseHTTPRequestHandler):
    """Vercel Python function: POST {"answers": [{"question", "answer"}]}."""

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
            results = [analyze(str(item["question"]), str(item["answer"])) for item in answers]
        except (ValueError, KeyError, TypeError):
            return self._reply(400, {"message": "Send a list of one to five answers."})
        self._reply(200, {"results": results})
