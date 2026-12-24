import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-validate-vat",
  name: "Validate VAT Number",
  description:
    "Validate an EU VAT number and return the registered company name and address. Pass your own VAT number as requester to also receive the official consultation number. [See the documentation](https://onomark.com/developers/) (1 credit)",
  version: "0.0.1",
  type: "action",
  props: {
    onomark,
    countryCode: {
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
  },
  async run({ $ }) {
    const data = {
      country_code: this.countryCode,
      vat_number: this.vatNumber,
    };
    if (this.requesterCountryCode) {
      data.requester_country_code = this.requesterCountryCode;
    }
    if (this.requesterVatNumber) {
      data.requester_vat_number = this.requesterVatNumber;
    }
    const response = await this.onomark.validateVat({ $, data });
    $.export(
      "$summary",
      `VAT ${this.countryCode}${this.vatNumber} is ${response.data.valid ? "valid" : "invalid"}`,
    );
    return response;
  },
};
