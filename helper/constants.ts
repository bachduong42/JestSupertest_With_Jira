export const BASE_URL = "https://2025-api-jest-supertest.atlassian.net/";
export const ENDPOINTS = {
  CREATE_ISSUE: "/rest/api/3/issue",
  GET_ISSUE: (issueIdOrKey: string) => `/rest/api/3/issue/${issueIdOrKey}`,
  ASSIGN_ISSUE: (issueIdOrKey: string) =>
    `/rest/api/3/issue/${issueIdOrKey}/assignee`,
};
export const STATUS_CODES = {
  SUCCESS: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};
