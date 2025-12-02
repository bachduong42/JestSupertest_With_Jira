import { globalConfig } from "../config/globalConfig";
import type { Issue } from "../types/type";

export const dataCreateIssueWithRequireField: Issue = {
  fields: {
    issuetype: { id: globalConfig.issueTypeId },
    project: { id: globalConfig.projectId },
    summary: faker.lorem.sentence(),
  },
};
