import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-search-trademarks",
  name: "Search Trademarks (US & Canada)",
  description:
    "Get a trademark verdict, up to 10 matches and a plain-language risk explanation for a name in the US and Canadian registers. [See the documentation](https://onomark.com/developers/) (100 → 50 credits by monthly volume)",
  version: "0.0.1",
  type: "action",
  props: {
    onomark,
    name: {
      type: "string",
      label: "Name",
      description: "The name to examine (minimum 2 characters)",
    },
    countries: {
      type: "string[]",
      label: "Countries",
      description: "Registers to search. Defaults to both US and CA",
      options: ["US", "CA"],
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum matches to return (1–10)",
      min: 1,
      max: 10,
      optional: true,
    },
  },
  async run({ $ }) {
    const data = { name: this.name };
    if (this.countries?.length) data.countries = this.countries;
    if (this.limit) data.limit = this.limit;
    const response = await this.onomark.searchTrademarks({ $, data });
    $.export(
      "$summary",
      `Verdict for "${this.name}": ${response.data.verdict} (${response.data.total_matches} matches, ${response.credits_charged} credits)`,
    );
    return response;
  },
};
