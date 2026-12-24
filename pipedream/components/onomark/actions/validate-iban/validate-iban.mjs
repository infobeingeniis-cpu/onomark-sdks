import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-validate-iban",
  name: "Validate IBAN",
  description:
    "Validate an IBAN's structure (ISO 13616, mod-97 check digits, country and SEPA zone). [See the documentation](https://onomark.com/developers/) (1 credit)",
  version: "0.0.1",
  type: "action",
  props: {
    onomark,
    iban: {
      propDefinition: [onomark, "iban"],
    },
  },
  async run({ $ }) {
    const response = await this.onomark.validateIban({
      $,
      data: { iban: this.iban },
    });
    $.export(
      "$summary",
      `IBAN is ${response.data.valid ? "valid" : `invalid (${response.data.reason || "unknown reason"})`}`,
    );
    return response;
  },
};
