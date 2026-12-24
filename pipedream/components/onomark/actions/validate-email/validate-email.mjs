import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-validate-email",
  name: "Validate Email",
  description:
    "Check an email address format and its domain's mail servers. Mailbox existence is never claimed. [See the documentation](https://onomark.com/developers/) (1 credit)",
  version: "0.0.1",
  type: "action",
  props: {
    onomark,
    email: {
      propDefinition: [onomark, "email"],
    },
  },
  async run({ $ }) {
    const response = await this.onomark.validateEmail({
      $,
      data: { email: this.email },
    });
    $.export(
      "$summary",
      `${this.email}: format ${response.data.format_valid ? "valid" : "invalid"}, MX ${response.data.mx_found ? "found" : "not found"}`,
    );
    return response;
  },
};
