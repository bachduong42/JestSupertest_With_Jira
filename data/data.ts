import { globalConfig } from "../config/globalConfig";
import type { Issue } from "../types/type";
import faker from "faker";
/**
 * Sample issue data with required fields only, used for testing issue creation - CI-001.
 */
export const sampleIssueRequiredFields: Issue = {
  fields: {
    issuetype: { id: globalConfig.issueTypeId },
    project: { id: globalConfig.projectId },
    summary: faker.lorem.sentence(),
  },
};
