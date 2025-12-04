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

export const issueGetSchema = {
  type: "object",
  required: ["id", "key", "self", "fields"],
  properties: {
    id: { type: "string" },
    key: {
      type: "string",
      pattern: "^JS2-\\d+$",
    },
    self: {
      type: "string",
      format: "uri",
    },

    fields: {
      type: "object",
      required: ["summary", "issuetype", "project"],
      properties: {
        summary: { type: "string" },

        issuetype: {
          type: "object",
          required: ["id"],
          properties: {
            id: { type: "string" },
          },
        },

        project: {
          type: "object",
          required: ["id"],
          properties: {
            id: { type: "string" },
          },
        },
      },
    },
  },
};

export const issueGetSummarySchema = {
  type: "object",
  required: ["id", "self", "key", "fields"],
  properties: {
    id: { type: "string" },
    self: { type: "string", format: "uri" },
    key: { type: "string", pattern: "^JS2-\\d+$" },
    fields: {
      type: "object",
      required: ["summary"],
      properties: {
        summary: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  additionalProperties: false,
};
