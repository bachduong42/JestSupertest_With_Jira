export const ENDPOINTS = {
  CREATE_ISSUE: "/rest/api/3/issue",
  GET_ISSUE: (issueIdOrKey: string) => `/rest/api/3/issue/${issueIdOrKey}`,
  ASSIGN_ISSUE: (issueIdOrKey: string) =>
    `/rest/api/3/issue/${issueIdOrKey}/assignee`,
  DELETE_ISSUE: (issueId: string) => `/rest/api/3/issue/${issueId}`,
};

export const STATUS_CODES = {
  SUCCESS: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  REQUEST_ENTITY_TOO_LARGE: 413,
  INTERNAL_SERVER_ERROR: 500,
};
