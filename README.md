# ONOMARK SDKs and integrations

Official thin clients and tool integrations for the
[ONOMARK API](https://onomark.com/developers/) — trademark answers per query
for nine registers — the United States and the European Union queried live,
and Canada, Singapore, Brazil, Chile, Colombia, Peru and Ecuador answered
from ONOMARK's own register databases, each with its coverage note (verdict,
matches and a plain-language risk explanation), plus European validations (VAT with consultation number, IBAN
structure, email format and mail-server checks, and an SME combined check).

API contract (OpenAPI 3.1):
https://github.com/infobeingeniis-cpu/onomark-api

Get a key (25 free trial credits, no card):
https://onomark.com/developers/panel/ · Support: support@onomark.com

## What's here

| Folder | What it is | Install |
| --- | --- | --- |
| [`javascript/`](javascript/) | npm package **`onomark`** — JS/TS client, zero dependencies, Node 18+ | `npm install onomark` |
| [`python/`](python/) | PyPI package **`onomark`** — Python client, standard library only, Python 3.9+ | `pip install onomark` |
| [`pipedream/`](pipedream/) | Pipedream components (app + 5 actions), ready for the pipedreamhq/pipedream repo | see its README for the registration step |

## Also available

- **n8n community node** — `n8n-nodes-onomark`, in its own repo:
  https://github.com/infobeingeniis-cpu/n8n-nodes-onomark
  (install from n8n: Settings → Community Nodes → Install)

## The API in one call

```bash
curl -X POST https://nqnqpbusjrsartwjfznu.supabase.co/functions/v1/onomark-gateway/v1/trademarks/search \
  -H "x-api-key: onmk_tu_clave" \
  -H "content-type: application/json" \
  -d '{"name": "nike", "countries": ["US", "CA"]}'
```

```json
{
  "data": {
    "query": "nike",
    "verdict": "conflict",
    "explanation": "An identical live trademark was found. Using this name carries a direct conflict risk.",
    "total_matches": 8
  },
  "credits_charged": 100,
  "balance_after": 900,
  "latency_ms": 1430
}
```

Billing is by prepaid credits: packs of 1,000 / 6,250 / 33,000 credits for
€10 / €50 / €200. Paid credits never expire. If a check cannot be completed,
the call returns 502 and the charge is fully refunded.

## License

MIT for the client code in this repository. The API itself is a paid service
under the [ONOMARK Terms of Service](https://onomark.com/terms/).
