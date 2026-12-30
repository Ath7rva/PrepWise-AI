import json
import pathlib
import sys
import threading
import unittest
import urllib.error
import urllib.request
from http.server import HTTPServer

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "client" / "api"))
from analyze import analyze, handler  # noqa: E402


class AnalyzeTest(unittest.TestCase):
    def test_counts_words_and_fillers(self):
        result = analyze("What is a closure?", "Um, basically a closure is, you know, a function with its scope.")
        self.assertEqual(result["wordCount"], 12)
        self.assertEqual(result["fillers"], ["um", "basically", "you know"])
        self.assertEqual(result["fillerCount"], 3)

    def test_term_coverage_ignores_word_endings(self):
        result = analyze("How do React components share state?", "A React component can lift its states up.")
        self.assertEqual((result["termsCovered"], result["termsTotal"]), (3, 4))

    def test_detects_a_concrete_example(self):
        self.assertTrue(analyze("Q", "I reduced load time by 40%.")["hasExample"])
        self.assertFalse(analyze("Q", "It is good practice.")["hasExample"])

    def test_skipped_answer_has_no_analysis(self):
        self.assertIsNone(analyze("What is REST?", "   "))


class HandlerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        handler.log_message = lambda *args: None
        cls.server = HTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def post(self, body):
        request = urllib.request.Request(f"http://127.0.0.1:{self.server.server_port}", json.dumps(body).encode())
        with urllib.request.urlopen(request) as response:
            return json.load(response)

    def test_returns_one_result_per_answer(self):
        body = self.post({"answers": [{"question": "What is REST?", "answer": "REST uses HTTP."}, {"question": "Q", "answer": ""}]})
        self.assertEqual(body["results"][0]["wordCount"], 3)
        self.assertIsNone(body["results"][1])

    def test_rejects_bad_input(self):
        for body in ({}, {"answers": []}, {"answers": "x"}, {"answers": [1]}):
            with self.assertRaises(urllib.error.HTTPError) as caught:
                self.post(body)
            self.assertEqual(caught.exception.code, 400)
            caught.exception.close()


if __name__ == "__main__":
    unittest.main()
