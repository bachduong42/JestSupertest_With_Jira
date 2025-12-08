export const attachmentSchema = {
  type: "array",
  items: {
    type: "object",
    required: [
      "self",
      "id",
      "filename",
      "author",
      "created",
      "size",
      "mimeType",
      "content",
    ],
    properties: {
      self: { type: "string" },
      id: { type: "string" },
      filename: { type: "string" },
      created: { type: "string" },
      size: { type: "number" },
      mimeType: { type: "string" },
      content: { type: "string" },

      author: {
        type: "object",
        required: [
          "self",
          "accountId",
          "emailAddress",
          "avatarUrls",
          "displayName",
          "active",
          "timeZone",
          "accountType",
        ],
        properties: {
          self: { type: "string" },
          accountId: { type: "string" },
          emailAddress: { type: "string" },
          avatarUrls: { type: "object" }, // Jira trả object => không cần validate sâu
          displayName: { type: "string" },
          active: { type: "boolean" },
          timeZone: { type: "string" },
          accountType: { type: "string" },
        },
      },
    },
  },
};
