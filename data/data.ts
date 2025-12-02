import type { Issue } from "../types/type";

export const dataCreateIssueWithRequireField: Issue = {
  fields: {
    issuetype: { id: "10006" },
    project: { id: "10001" },
    summary: "Test issue created by Jest",
  },
};
