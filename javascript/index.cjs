'use strict';

/**
 * ONOMARK API — thin JavaScript client.
 *
 * One method per endpoint of https://onomark.com/developers/
 * Every successful call resolves with the API envelope:
 *   { data, credits_charged, balance_after, latency_ms }
 * Every failure rejects with an OnomarkError carrying the HTTP status,
 * the machine-readable `code` and the human-readable `detail`.
 */

const DEFAULT_BASE_URL =
  'https://nqnqpbusjrsartwjfznu.supabase.co/functions/v1/onomark-gateway';

class OnomarkError extends Error {
  constructor(status, body) {
    const code = (body && body.error) || `http_${status}`;
    const detail = (body && body.detail) || '';
    super(detail ? `${code}: ${detail}` : code);
    this.name = 'OnomarkError';
    this.status = status;
    this.code = code;
    this.detail = detail;
    this.body = body || null;
  }
}

class Onomark {
  /**
   * @param {string} apiKey  Your API key (starts with `onmk_`). Get one at
   *                         https://onomark.com/developers/panel/
   * @param {object} [options]
   * @param {string} [options.baseUrl]  Override the gateway URL (testing).
   * @param {Function} [options.fetch]  Custom fetch implementation.
   */
  constructor(apiKey, options = {}) {
    if (!apiKey || typeof apiKey !== 'string') {
      throw new TypeError('Onomark: an API key string is required');
    }
    this.apiKey = apiKey;
    this.baseUrl = (options.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
    this._fetch = options.fetch || globalThis.fetch;
    if (typeof this._fetch !== 'function') {
      throw new TypeError(
        'Onomark: no fetch implementation found. Use Node.js 18+ or pass options.fetch.'
      );
    }
  }

  async _post(path, body) {
    const response = await this._fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': this.apiKey,
      },
      body: JSON.stringify(body || {}),
    });
    let parsed = null;
    const text = await response.text();
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    if (!response.ok) {
      throw new OnomarkError(response.status, parsed);
    }
    return parsed;
  }

  /**
   * Validate an EU VAT number (1 credit).
   * Pass your own VAT number as requester to also receive the official
   * consultation number.
   * @param {{country_code: string, vat_number: string,
   *          requester_country_code?: string,
   *          requester_vat_number?: string}} input
   */
  validateVat(input) {
    return this._post('/v1/validate/vat', input);
  }

  /**
   * Validate an IBAN's structure (1 credit).
   * @param {string|{iban: string}} input  IBAN, with or without spaces.
   */
  validateIban(input) {
    const body = typeof input === 'string' ? { iban: input } : input;
    return this._post('/v1/validate/iban', body);
  }

  /**
   * Check an email address format and mail server (1 credit).
   * Mailbox existence is never claimed.
   * @param {string|{email: string}} input
   */
  validateEmail(input) {
    const body = typeof input === 'string' ? { email: input } : input;
    return this._post('/v1/validate/email', body);
  }

  /**
   * SME combined check (20 credits): VAT + IBAN + email + company data
   * attached to the VAT registration, in one call.
   * @param {{vat: object, iban: string, email: string}} input
   */
  bundleSme(input) {
    return this._post('/v1/bundle/sme', input);
  }

  /**
   * Trademark answers for nine registers (100 → 50 credits by monthly
   * volume): US and EU queried live; Canada, Singapore, Brazil, Chile,
   * Colombia, Peru and Ecuador from ONOMARK's own register databases.
   * Returns a verdict, up to 10 matches per register and a plain-language
   * risk explanation.
   * @param {{name: string, countries?: Array<'US'|'EU'|'CA'|'SG'|'BR'|'CL'|'CO'|'PE'|'EC'>, limit?: number}} input
   */
  searchTrademarks(input) {
    return this._post('/v1/trademarks/search', input);
  }
}

module.exports = { Onomark, OnomarkError, DEFAULT_BASE_URL };
