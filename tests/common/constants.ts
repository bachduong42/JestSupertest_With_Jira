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

export const ERROR_MESSAGES = {
  NO_PERMISSION_CREATE_ISSUE:
    "You do not have permission to create issues in this project.",
  NO_PERMISSION_GET_ISSUE:
    "Issue does not exist or you do not have permission to see it.",
};

export const INVALID_ISSUE_ID = "invalid-id";
