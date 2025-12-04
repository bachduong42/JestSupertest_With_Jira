import type { Issue } from "../../../tests/common/type";
import faker from "faker";
import { globalConfig } from "../../config/loadEnv";
/**
 * Sample issue data with default required fields, used for testing issue creation.
 * @param options Optional fields to override or add (e.g., description, dueDate)
 * @returns A new Issue object
 */
export const generatePayLoadIssue = (options?: {
  summary?: string;
  description?: string;
  dueDate?: string;
  [key: string]: any;
}): Issue => {
  const basePayload: Issue = {
    fields: {
      issuetype: { id: globalConfig.project.issueTypeId },
      project: { id: globalConfig.project.id },
      summary: options?.summary ?? faker.lorem.sentence(),
    },
  };

  if (!options) return basePayload;

  const { description, dueDate, ...rest } = options;

  basePayload.fields = {
    ...basePayload.fields,
    ...rest,
  };

  if (description !== undefined) {
    basePayload.fields.description = {
      type: "doc",
      version: 1,
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: description }],
        },
      ],
    };
  }

  if (dueDate !== undefined) {
    basePayload.fields.duedate = dueDate;
  }
  return basePayload;
};
