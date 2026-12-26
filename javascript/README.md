# onomark — JavaScript / TypeScript client for the ONOMARK API

One API for two jobs: **trademark answers per query for nine registers — the
United States and the European Union queried live, and Canada, Singapore,
Brazil, Chile, Colombia, Peru and Ecuador answered from ONOMARK's own
register databases, each with its coverage note** (verdict, matches and a
plain-language risk explanation — answers only,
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
npm install onomark
```

Requires Node.js 18+ (or any runtime with a global `fetch`). Zero dependencies.
Works in CommonJS and ESM, and ships TypeScript types.

## Quickstart

```js
import { Onomark } from 'onomark';

const client = new Onomark('onmk_tu_clave'); // your key from the developer panel

// Trademark answers for nine registers (100 → 50 credits by monthly volume)
const check = await client.searchTrademarks({ name: 'nike', countries: ['US', 'CA'] });
console.log(check.data.verdict);      // "conflict"
console.log(check.data.explanation);  // "An identical live trademark was found..."
console.log(check.balance_after);     // 900
```

Every successful call resolves with the API envelope:

```js
{
  data: { /* the endpoint's result object */ },
  credits_charged: 100,
  balance_after: 900,
  latency_ms: 1430,
  usage_id: "3f8a1c2e-9b4d-4e5f-a6b7-c8d9e0f1a2b3",
  delivery_status: "pending",
  delivery: { confirm_endpoint: "/v1/usage/confirm", recover_endpoint: "/v1/usage/recover", confirm_window_hours: 24, result_retention_days: 7 }
}
```

**No charged answer is ever lost.** The full result of every charged call is
stored server-side under its `usage_id` for 7 days: if a response is lost in
transit, the same result can be recovered free of charge — you never pay twice
for the same answer. The 1.1.1 release of this SDK confirms each delivery
automatically and recovers a cut-off response transparently; on any version
you can also drive the protocol yourself with the API's
`/v1/usage/confirm`, `/v1/usage/recover` and `/v1/usage/pending` endpoints.

## Methods

| Method | Endpoint | Cost |
| --- | --- | --- |
| `validateVat({ country_code, vat_number, requester_country_code?, requester_vat_number? })` | `POST /v1/validate/vat` | 1 credit |
| `validateIban(iban)` | `POST /v1/validate/iban` | 1 credit |
| `validateEmail(email)` | `POST /v1/validate/email` | 1 credit |
| `bundleSme({ vat, iban, email })` | `POST /v1/bundle/sme` | 20 credits |
| `searchTrademarks({ name, countries?, limit? })` | `POST /v1/trademarks/search` | 100 → 50 credits |

### Examples (real response shapes)

```js
// VAT — pass your own VAT number as requester to get the consultation number
const vat = await client.validateVat({ country_code: 'IE', vat_number: '6388047V' });
// vat.data → { valid: true, country_code: "IE", vat_number: "6388047V",
//   company_name: "GOOGLE IRELAND LIMITED",
//   company_address: "Gordon House, Barrow Street, Dublin 4, Ireland",
//   consultation_number: null, checked_at: "2026-12-24T00:00:00.000Z" }

// IBAN structure (ISO 13616, mod-97, SEPA zone)
const iban = await client.validateIban('DE89 3704 0044 0532 0130 00');
// iban.data → { valid: true, country: "DE", check_digits: "89", sepa_zone: true, length: 22 }

// Email format + mail-server check (mailbox existence is never claimed)
const email = await client.validateEmail('someone@example.com');
// email.data → { format_valid: true, domain: "example.com", mx_found: true,
//   accepts_mail: true, note: "Format and mail-server checks only; ..." }

// SME combined check in one call
const sme = await client.bundleSme({
  vat: { country_code: 'IE', vat_number: '6388047V' },
  iban: 'DE89 3704 0044 0532 0130 00',
  email: 'billing@example.com',
});
// sme.data → { vat: {...}, iban: {...}, email: {...}, company: {...} | null }
```

## Errors

Failures reject with `OnomarkError`, carrying `status`, the machine-readable
`code` and a human-readable `detail`:

```js
import { OnomarkError } from 'onomark';

try {
  await client.searchTrademarks({ name: 'nike' });
} catch (err) {
  if (err instanceof OnomarkError) {
    console.log(err.status, err.code); // 402, "insufficient_credits"
  }
}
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
