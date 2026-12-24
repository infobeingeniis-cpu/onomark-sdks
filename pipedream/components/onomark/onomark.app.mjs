import { axios } from "@pipedream/platform";

/**
 * ONOMARK API app for Pipedream.
 *
 * Trademark answers for nine registers (US & EU live; Canada, Singapore,
 * Brazil, Chile, Colombia, Peru and Ecuador from ONOMARK's own register
 * databases), plus EU VAT, IBAN and email validation. Auth is a single API key sent as the `x-api-key` header
 * (custom auth field `api_key`, wired when the app is registered).
 *
 * Get a key in the developer panel: https://onomark.com/developers/panel/
 * Support: support@onomark.com
 */
export default {
  type: "app",
  app: "onomark",
  propDefinitions: {
    vatCountryCode: {
      type: "string",
      label: "Country Code",
      description: "EU member state code of the VAT number, e.g. `IE`",
    },
    vatNumber: {
      type: "string",
      label: "VAT Number",
      description: "The VAT number without the country prefix",
    },
    requesterCountryCode: {
      type: "string",
      label: "Requester Country Code",
      description:
        "Optional. Your own country code — provide together with your VAT number to receive the official consultation number",
      optional: true,
    },
    requesterVatNumber: {
      type: "string",
      label: "Requester VAT Number",
      description: "Optional. Your own VAT number",
      optional: true,
    },
    iban: {
      type: "string",
      label: "IBAN",
      description: "IBAN, with or without spaces",
    },
    email: {
      type: "string",
      label: "Email",
      description: "Email address to check (format and mail server only)",
    },
  },
  methods: {
    _baseUrl() {
      return "https://nqnqpbusjrsartwjfznu.supabase.co/functions/v1/onomark-gateway";
    },
    _headers() {
      return {
        "content-type": "application/json",
        "x-api-key": this.$auth.api_key,
      };
    },
    async _request({ $, path, data }) {
      return axios($, {
        method: "POST",
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        data,
      });
    },
    async validateVat({ $, data }) {
      return this._request({ $, path: "/v1/validate/vat", data });
    },
    async validateIban({ $, data }) {
      return this._request({ $, path: "/v1/validate/iban", data });
    },
    async validateEmail({ $, data }) {
      return this._request({ $, path: "/v1/validate/email", data });
    },
    async bundleSme({ $, data }) {
      return this._request({ $, path: "/v1/bundle/sme", data });
    },
    async searchTrademarks({ $, data }) {
      return this._request({ $, path: "/v1/trademarks/search", data });
    },
  },
};
