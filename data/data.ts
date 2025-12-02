import type { Issue } from "../types/type";
import faker from "faker";
/**
 * Sample issue data with required fields only, used for testing issue creation - CI-001.
 */
export const sampleIssueRequiredFields: Issue = {
  fields: {
    issuetype: { id: "10006" },
    project: { id: "10001" },
    summary: faker.lorem.sentence(),
  },
};
