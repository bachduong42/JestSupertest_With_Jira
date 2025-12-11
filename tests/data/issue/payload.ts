import type { Issue } from "../../types/types";
import faker from "faker";
import { globalConfig } from "../../config/loadEnv";
import { INVALID_DUE_DATE_FORMAT } from "../../common/constants";

type OptionalFields = Partial<Issue["fields"]>;

/**
 * Generate a base issue payload with required fields and allows adding optional fields.
 * @param optionalFields - Fields to override or append to the default payload
 * @returns Issue payload object
 */
export const generateIssue = (optionalFields: OptionalFields = {}): Issue => {
  return {
    fields: {
      project: { id: globalConfig.project.id },
      issuetype: { id: globalConfig.project.issueTypeId },
      summary: faker.lorem.sentence(),
      ...optionalFields,
    },
  };
};

/**
 * Generate an issue with only required fields.
 * @returns Issue payload with default required fields
 */
export const generateIssueWithRequiredFields = (): Issue => {
  return generateIssue();
};

/**
 * Generate an issue with both required fields and optional fields
 * @returns Issue payload containing optional fields
 */
export const generateIssueWithOptionalFields = (): Issue => {
  return generateIssue({
    description: {
      type: "doc",
      version: 1,
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: faker.lorem.paragraph() }],
        },
      ],
    },
    duedate: faker.date.future().toISOString().split("T")[0]!,
  });
};

/**
 * Generate an issue payload with an invalid due date value.
 * @returns Issue payload with invalid due date
 */
export const generateIssueWithInvalidDueDate = (): Issue => {
  return generateIssue({
    duedate: INVALID_DUE_DATE_FORMAT,
  });
};

/**
 * Generate an issue payload missing the required "summary" field.
 * @returns Issue payload without the summary field
 */
export const generateIssueMissingSummary = (): Issue => {
  const payload = generateIssue();
  delete payload.fields.summary;
  return payload;
};
