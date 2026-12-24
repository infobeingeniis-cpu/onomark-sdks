'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Onomark, OnomarkError } = require('../index.cjs');

function mockFetch(captured, status, payload) {
  return async (url, init) => {
    captured.url = url;
    captured.init = init;
    return {
      ok: status >= 200 && status < 300,
      status,
      text: async () => JSON.stringify(payload),
    };
  };
}

test('validateVat posts to the right path with the API key header', async () => {
  const captured = {};
  const envelope = {
    data: { valid: true, country_code: 'IE', vat_number: '6388047V' },
    credits_charged: 1,
    balance_after: 24,
    latency_ms: 812,
  };
  const client = new Onomark('onmk_tu_clave', {
    fetch: mockFetch(captured, 200, envelope),
  });
  const res = await client.validateVat({ country_code: 'IE', vat_number: '6388047V' });
  assert.equal(
    captured.url,
    'https://nqnqpbusjrsartwjfznu.supabase.co/functions/v1/onomark-gateway/v1/validate/vat'
  );
  assert.equal(captured.init.method, 'POST');
  assert.equal(captured.init.headers['x-api-key'], 'onmk_tu_clave');
  assert.deepEqual(JSON.parse(captured.init.body), {
    country_code: 'IE',
    vat_number: '6388047V',
  });
  assert.deepEqual(res, envelope);
});

test('searchTrademarks returns verdict envelope', async () => {
  const envelope = {
    data: { query: 'nike', verdict: 'conflict', matches: [], total_matches: 8 },
    credits_charged: 100,
    balance_after: 900,
    latency_ms: 1430,
  };
  const client = new Onomark('onmk_tu_clave', {
    fetch: mockFetch({}, 200, envelope),
  });
  const res = await client.searchTrademarks({ name: 'nike', countries: ['US', 'CA'] });
  assert.equal(res.data.verdict, 'conflict');
  assert.equal(res.credits_charged, 100);
});

test('string shortcuts for IBAN and email build the right bodies', async () => {
  const captured = {};
  const client = new Onomark('onmk_tu_clave', {
    fetch: mockFetch(captured, 200, { data: {}, credits_charged: 1, balance_after: 1, latency_ms: 1 }),
  });
  await client.validateIban('DE89 3704 0044 0532 0130 00');
  assert.deepEqual(JSON.parse(captured.init.body), { iban: 'DE89 3704 0044 0532 0130 00' });
  await client.validateEmail('someone@example.com');
  assert.deepEqual(JSON.parse(captured.init.body), { email: 'someone@example.com' });
});

test('401 maps to OnomarkError with code and status', async () => {
  const client = new Onomark('onmk_mala', {
    fetch: mockFetch({}, 401, { error: 'missing_or_invalid_api_key' }),
  });
  await assert.rejects(client.validateEmail('a@b.co'), (err) => {
    assert.ok(err instanceof OnomarkError);
    assert.equal(err.status, 401);
    assert.equal(err.code, 'missing_or_invalid_api_key');
    return true;
  });
});

test('402 insufficient credits maps to OnomarkError', async () => {
  const client = new Onomark('onmk_tu_clave', {
    fetch: mockFetch({}, 402, { error: 'insufficient_credits' }),
  });
  await assert.rejects(client.validateVat({ country_code: 'IE', vat_number: '1' }), (err) => {
    assert.equal(err.status, 402);
    assert.equal(err.code, 'insufficient_credits');
    return true;
  });
});
