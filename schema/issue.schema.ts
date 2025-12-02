export const issueSchema = {
  type: "object",
  required: ["id", "key", "self"],
  properties: {
    id: { type: "string" },
    key: {
      type: "string",
      pattern: "^JS2-\\d+$",
    },
    self: { type: "string", format: "uri" },
  },
};
