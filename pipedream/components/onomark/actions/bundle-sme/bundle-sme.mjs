import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-bundle-sme",
  name: "SME Combined Check",
  description:
    "One call for onboarding and invoicing flows: VAT validation with consultation number, IBAN structure, email checks and the company data attached to the VAT registration. [See the documentation](https://onomark.com/developers/) (20 credits)",
  version: "0.0.1",
  type: "action",
  props: {
    onomark,
    vatCountryCode: {
      propDefinition: [onomark, "vatCountryCode"],
    },
    vatNumber: {
      propDefinition: [onomark, "vatNumber"],
    },
    requesterCountryCode: {
      propDefinition: [onomark, "requesterCountryCode"],
    },
    requesterVatNumber: {
      propDefinition: [onomark, "requesterVatNumber"],
    },
    iban: {
      propDefinition: [onomark, "iban"],
    },
    email: {
      propDefinition: [onomark, "email"],
    },
  },
  async run({ $ }) {
    const vat = {
      country_code: this.vatCountryCode,
      vat_number: this.vatNumber,
    };
    if (this.requesterCountryCode) {
      vat.requester_country_code = this.requesterCountryCode;
    }
    if (this.requesterVatNumber) {
      vat.requester_vat_number = this.requesterVatNumber;
    }
    const response = await this.onomark.bundleSme({
      $,
      data: { vat, iban: this.iban, email: this.email },
    });
    $.export(
      "$summary",
      `SME check complete: VAT ${response.data.vat.valid ? "valid" : "invalid"}, IBAN ${response.data.iban.valid ? "valid" : "invalid"}, email format ${response.data.email.format_valid ? "valid" : "invalid"} (${response.credits_charged} credits)`,
    );
    return response;
  },
};
