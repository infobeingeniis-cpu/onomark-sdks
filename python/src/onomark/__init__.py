"""Thin Python client for the ONOMARK API.

One method per endpoint of https://onomark.com/developers/
Every successful call returns an :class:`ApiResponse` wrapping the API
envelope (``data``, ``credits_charged``, ``balance_after``, ``latency_ms``).
Every failure raises :class:`OnomarkError` with the HTTP ``status``, the
machine-readable ``code`` and the human-readable ``detail``.

Standard library only — no dependencies.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import Any, Optional

__all__ = ["Onomark", "OnomarkError", "ApiResponse", "DEFAULT_BASE_URL"]
__version__ = "1.0.0"

DEFAULT_BASE_URL = (
    "https://nqnqpbusjrsartwjfznu.supabase.co/functions/v1/onomark-gateway"
)


class OnomarkError(Exception):
    """Raised for every non-2xx response from the ONOMARK API."""

    def __init__(self, status: int, body: Optional[dict] = None) -> None:
        body = body or {}
        self.status = status
        self.code = body.get("error") or f"http_{status}"
        self.detail = body.get("detail") or ""
        self.body = body
        message = f"{self.code}: {self.detail}" if self.detail else self.code
        super().__init__(message)


@dataclass
class ApiResponse:
    """The envelope every successful ONOMARK API call returns."""

    data: Any
    credits_charged: int
    balance_after: int
    latency_ms: int

    @classmethod
    def from_envelope(cls, envelope: dict) -> "ApiResponse":
        return cls(
            data=envelope.get("data"),
            credits_charged=envelope.get("credits_charged", 0),
            balance_after=envelope.get("balance_after", 0),
            latency_ms=envelope.get("latency_ms", 0),
        )


class Onomark:
    """Client for the ONOMARK API.

    Get a key in the developer panel: https://onomark.com/developers/panel/
    """

    def __init__(
        self,
        api_key: str,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = 30.0,
    ) -> None:
        if not api_key or not isinstance(api_key, str):
            raise TypeError("Onomark: an API key string is required")
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    # -- transport ---------------------------------------------------------
    def _post(self, path: str, body: dict) -> ApiResponse:
        request = urllib.request.Request(
            f"{self.base_url}{path}",
            data=json.dumps(body).encode("utf-8"),
            method="POST",
            headers={
                "content-type": "application/json",
                "x-api-key": self.api_key,
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as err:
            raw = err.read().decode("utf-8", "replace")
            try:
                parsed = json.loads(raw) if raw else {}
            except json.JSONDecodeError:
                parsed = {}
            raise OnomarkError(err.code, parsed) from None
        return ApiResponse.from_envelope(payload)

    # -- endpoints ---------------------------------------------------------
    def validate_vat(
        self,
        country_code: str,
        vat_number: str,
        requester_country_code: Optional[str] = None,
        requester_vat_number: Optional[str] = None,
    ) -> ApiResponse:
        """Validate an EU VAT number (1 credit).

        Pass your own VAT number as requester to also receive the official
        consultation number.
        """
        body: dict[str, Any] = {
            "country_code": country_code,
            "vat_number": vat_number,
        }
        if requester_country_code is not None:
            body["requester_country_code"] = requester_country_code
        if requester_vat_number is not None:
            body["requester_vat_number"] = requester_vat_number
        return self._post("/v1/validate/vat", body)

    def validate_iban(self, iban: str) -> ApiResponse:
        """Validate an IBAN's structure (1 credit)."""
        return self._post("/v1/validate/iban", {"iban": iban})

    def validate_email(self, email: str) -> ApiResponse:
        """Check an email address format and mail server (1 credit).

        Mailbox existence is never claimed.
        """
        return self._post("/v1/validate/email", {"email": email})

    def bundle_sme(self, vat: dict, iban: str, email: str) -> ApiResponse:
        """SME combined check (20 credits): VAT + IBAN + email + company."""
        return self._post(
            "/v1/bundle/sme", {"vat": vat, "iban": iban, "email": email}
        )

    def search_trademarks(
        self,
        name: str,
        countries: Optional[list] = None,
        limit: Optional[int] = None,
    ) -> ApiResponse:
        """Trademark answers for nine registers (100 → 50 credits by volume).

        The US and EU are queried live; Canada, Singapore, Brazil, Chile,
        Colombia, Peru and Ecuador are answered from ONOMARK's own register
        databases, each with its coverage note. Returns a verdict, up to 10
        matches per register and a plain-language risk explanation.
        """
        body: dict[str, Any] = {"name": name}
        if countries is not None:
            body["countries"] = countries
        if limit is not None:
            body["limit"] = limit
        return self._post("/v1/trademarks/search", body)
