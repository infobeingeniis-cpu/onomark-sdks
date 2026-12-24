# ONOMARK for Pipedream — components ready to publish

Pipedream components for the **ONOMARK API** (trademark answers for the US &
Canada, plus EU VAT, IBAN and email validation), laid out exactly as the
[pipedreamhq/pipedream](https://github.com/pipedreamhq/pipedream) repository
expects them:

```text
components/onomark/
  onomark.app.mjs                         the app (x-api-key auth, 5 methods)
  actions/
    search-trademarks/search-trademarks.mjs
    validate-vat/validate-vat.mjs
    validate-iban/validate-iban.mjs
    validate-email/validate-email.mjs
    bundle-sme/bundle-sme.mjs
```

Every action returns the API envelope (`data`, `credits_charged`,
`balance_after`, `latency_ms`) and exports a human-readable `$summary`.

- API docs: https://onomark.com/developers/
- OpenAPI: https://github.com/infobeingeniis-cpu/onomark-api
- Support: support@onomark.com

## The one remaining step (needs a Pipedream app registration)

Pipedream components become public only when the app is registered in
Pipedream's system, which happens through their GitHub repository — there is
no self-serve publish for a brand-new app without that review. Exact steps:

1. Fork https://github.com/pipedreamhq/pipedream (any GitHub account).
2. Copy this folder's `components/onomark/` into the fork's `components/`
   directory, unchanged.
3. Open a pull request titled `New App: ONOMARK` describing the API, the
   credit model (25 free trial credits, no card) and linking
   https://onomark.com/developers/ and the OpenAPI repo.
4. In the PR, ask Pipedream to register the app slug `onomark` with custom
   auth: a single secret field named `api_key`, sent as the `x-api-key`
   header. The app file already reads it as `this.$auth.api_key`.
5. After the PR merges, the five actions appear in the Pipedream builder for
   every user, and anyone can connect with a key from
   https://onomark.com/developers/panel/.

Alternative once a Pipedream account exists: the same files can be published
to a workspace with the Pipedream CLI (`pd publish`) — but public discovery
still requires the app registration above.

No API key or secret appears anywhere in these files.
