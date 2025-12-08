export const attachmentSchema = {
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
    self: { type: "string", format: "uri" },
    id: { type: "string" },
    filename: { type: "string" },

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
        self: { type: "string", format: "uri" },
        accountId: { type: "string" },
        emailAddress: { type: "string", format: "email" },

        avatarUrls: {
          type: "object",
          required: ["16x16", "24x24", "32x32", "48x48"],
          properties: {
            "16x16": { type: "string", format: "uri" },
            "24x24": { type: "string", format: "uri" },
            "32x32": { type: "string", format: "uri" },
            "48x48": { type: "string", format: "uri" },
          },
        },

        displayName: { type: "string" },
        active: { type: "boolean" },
        timeZone: { type: "string" },
        accountType: { type: "string" },
      },
    },

    created: { type: "string", format: "date-time" },
    size: { type: "number" },
    mimeType: { type: "string" },
    content: { type: "string", format: "uri" },
  },
};
export const attachmentListSchema = {
  type: "array",
  items: attachmentSchema,
};
