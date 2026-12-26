# onomark — Python client for the ONOMARK API

One API for two jobs: **trademark answers per query for
nine registers — the United States and the European Union queried live, and
Canada, Singapore, Brazil, Chile, Colombia, Peru and Ecuador answered from
ONOMARK's own register databases, each with its coverage note** (verdict, matches and a plain-language risk explanation — answers only,
never raw register data), and **European validations** (VAT with consultation
number, IBAN structure, email format and mail-server checks, and an SME
combined check).

Billing is by prepaid credits: **25 free trial credits** (valid 15 days, no
card), packs of 1,000 / 6,250 / 33,000 credits for €10 / €50 / €200. Paid
credits never expire. If a check cannot be completed, the call returns 502 and
the charge is fully refunded.

- Get a key in the developer panel: https://onomark.com/developers/panel/
- Full API reference (OpenAPI): https://github.com/infobeingeniis-cpu/onomark-api
- Support: support@onomark.com

## Install

```bash
pip install onomark
```

Python 3.9+. Standard library only — zero dependencies.

## Quickstart

```python
from onomark import Onomark

client = Onomark("onmk_tu_clave")  # your key from the developer panel

# Trademark answers for nine registers (100 → 50 credits by monthly volume)
check = client.search_trademarks("nike", countries=["US", "CA"])
print(check.data["verdict"])      # "conflict"
print(check.data["explanation"])  # "An identical live trademark was found..."
print(check.balance_after)        # 900
```

Every successful call returns an `ApiResponse` with the envelope fields
`data`, `credits_charged`, `balance_after`, `latency_ms` — plus the delivery
fields `usage_id`, `delivery_status` and `recovered`.

**No charged answer is ever lost.** The full result of every charged call is
stored server-side under its `usage_id` for 7 days. This SDK (1.1.2) confirms
each delivery automatically and, if a response is cut off in transit, recovers
the very same stored result transparently — the returned `ApiResponse` then
carries `recovered=True`, with no second charge and no code changes on your
side. You can also drive the protocol yourself with the API's
`/v1/usage/confirm`, `/v1/usage/recover` and `/v1/usage/pending` endpoints.

## Methods

| Method | Endpoint | Cost |
| --- | --- | --- |
| `validate_vat(country_code, vat_number, requester_country_code=None, requester_vat_number=None)` | `POST /v1/validate/vat` | 1 credit |
| `validate_iban(iban)` | `POST /v1/validate/iban` | 1 credit |
| `validate_email(email)` | `POST /v1/validate/email` | 1 credit |
| `bundle_sme(vat, iban, email)` | `POST /v1/bundle/sme` | 20 credits |
| `search_trademarks(name, countries=None, limit=None)` | `POST /v1/trademarks/search` | 100 → 50 credits |

### Examples (real response shapes)

```python
# VAT — pass your own VAT number as requester to get the consultation number
vat = client.validate_vat("IE", "6388047V")
# vat.data → {"valid": True, "country_code": "IE", "vat_number": "6388047V",
#   "company_name": "GOOGLE IRELAND LIMITED",
#   "company_address": "Gordon House, Barrow Street, Dublin 4, Ireland",
#   "consultation_number": None, "checked_at": "2026-12-24T00:00:00.000Z"}

# IBAN structure (ISO 13616, mod-97, SEPA zone)
iban = client.validate_iban("DE89 3704 0044 0532 0130 00")
# iban.data → {"valid": True, "country": "DE", "check_digits": "89",
#              "sepa_zone": True, "length": 22}

# Email format + mail-server check (mailbox existence is never claimed)
email = client.validate_email("someone@example.com")
# email.data → {"format_valid": True, "domain": "example.com", "mx_found": True,
#               "accepts_mail": True, "note": "Format and mail-server checks only; ..."}

# SME combined check in one call
sme = client.bundle_sme(
    vat={"country_code": "IE", "vat_number": "6388047V"},
    iban="DE89 3704 0044 0532 0130 00",
    email="billing@example.com",
)
# sme.data → {"vat": {...}, "iban": {...}, "email": {...}, "company": {...} | None}
```

## Errors

Failures raise `OnomarkError`, carrying `status`, the machine-readable `code`
and a human-readable `detail`:

```python
from onomark import OnomarkError

try:
    client.search_trademarks("nike")
except OnomarkError as err:
    print(err.status, err.code)  # 402, "insufficient_credits"
```

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | *(message)* | Bad input. Never charged. |
| 401 | `invalid_key` | Missing or invalid API key. |
| 402 | `insufficient_credits` | The balance does not cover this call. |
| 403 | `key_revoked` | This API key has been revoked. |
| 429 | `rate_limited` | Per-key rate limit reached (`limit_per_min` in the body). |
| 502 | `source_unavailable` | The check could not be completed. Charge fully refunded. |

## License

MIT. The API itself is a paid service under the
[ONOMARK Terms of Service](https://onomark.com/terms/).
