"""Unit tests with a stubbed transport — no network, no real key."""

import io
import json
import sys
import unittest
import urllib.error
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from onomark import Onomark, OnomarkError  # noqa: E402


class FakeResponse:
    def __init__(self, payload):
        self._raw = json.dumps(payload).encode()

    def read(self):
        return self._raw

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


def stub_urlopen(captured, payload=None, error=None):
    def _open(request, timeout=None):
        captured["url"] = request.full_url
        captured["headers"] = dict(request.header_items())
        captured["body"] = json.loads(request.data.decode())
        if error is not None:
            raise error
        return FakeResponse(payload)

    return _open


class ClientTests(unittest.TestCase):
    def setUp(self):
        self._orig = __import__("onomark").__dict__["urllib"].request.urlopen

    def tearDown(self):
        import onomark

        onomark.urllib.request.urlopen = self._orig

    def patch(self, captured, payload=None, error=None):
        import onomark

        onomark.urllib.request.urlopen = stub_urlopen(captured, payload, error)

    def test_validate_vat_posts_with_key_header(self):
        captured = {}
        envelope = {
            "data": {"valid": True, "country_code": "IE", "vat_number": "6388047V"},
            "credits_charged": 1,
            "balance_after": 24,
            "latency_ms": 812,
        }
        self.patch(captured, envelope)
        client = Onomark("onmk_tu_clave")
        res = client.validate_vat("IE", "6388047V")
        self.assertTrue(captured["url"].endswith("/v1/validate/vat"))
        self.assertEqual(captured["headers"].get("X-api-key"), "onmk_tu_clave")
        self.assertEqual(
            captured["body"], {"country_code": "IE", "vat_number": "6388047V"}
        )
        self.assertEqual(res.data["valid"], True)
        self.assertEqual(res.credits_charged, 1)
        self.assertEqual(res.balance_after, 24)

    def test_search_trademarks_defaults_omitted(self):
        captured = {}
        envelope = {
            "data": {"query": "nike", "verdict": "conflict"},
            "credits_charged": 100,
            "balance_after": 900,
            "latency_ms": 1430,
        }
        self.patch(captured, envelope)
        client = Onomark("onmk_tu_clave")
        res = client.search_trademarks("nike")
        self.assertEqual(captured["body"], {"name": "nike"})
        self.assertEqual(res.data["verdict"], "conflict")

    def test_401_raises_onomark_error(self):
        body = json.dumps({"error": "missing_or_invalid_api_key"}).encode()
        err = urllib.error.HTTPError(
            "https://example.invalid", 401, "Unauthorized", {}, io.BytesIO(body)
        )
        self.patch({}, error=err)
        client = Onomark("onmk_mala")
        with self.assertRaises(OnomarkError) as ctx:
            client.validate_email("a@b.co")
        self.assertEqual(ctx.exception.status, 401)
        self.assertEqual(ctx.exception.code, "missing_or_invalid_api_key")


if __name__ == "__main__":
    unittest.main()
