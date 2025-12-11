import { CommonHelper } from "./commonHelper";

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
  NO_PERMISSION_ASSIGN_ISSUE:
    "Specified user does not exist or you do not have required permissions",
  MISSING_SUMMARY: "You must specify a summary of the issue.",
  INVALID_FORMAT_DUEDATE: 'The duedate must be of the format "yyyy-MM-dd"',
  ACCOUNT_ID_ONLY_IN_GDPR_MODE:
    "'accountId' must be the only user identifying query parameter in GDPR strict mode.",
  ATTACHMENT_EXCEEDS_MAX_SIZE: (fileSize: number) =>
    `Got error while saving attachment: Attachment size: ${fileSize} exceedes max allowed size: ${MAX_ALLOWED_SIZE}`,
  ATTACHMENT_NOT_EXIST: (attachmentId: string) =>
    `The attachment with id '${attachmentId}' does not exist`,
  NO_PERMISSION_DELETE_ATTACHMENT: (attachmentId: string) =>
    `You do not have permission to delete attachment with id: ${attachmentId}`,
};

export const INVALID_ISSUE_ID = "invalid-id";
export const EMPTY_VALUE = "";
export const MAX_ALLOWED_SIZE = 8388608;
export const PERFORMANCE_THRESHOLDS = {
  DELETE_ATTACHMENT: 1000,
};

const TEST_FILES = {
  VALID_FILE_PDF: "sample.pdf",
  VALID_FILE_DOC: "sample.doc",
  THROTTLED_FILE: "1mb.pdf",
  OVERSIZE_FILE: "10mb.pdf",
};

export const TEST_FILE_SINGLE = {
  get VALID_PDF() {
    return CommonHelper.getTestFilePath(TEST_FILES.VALID_FILE_PDF);
  },
  get VALID_DOC() {
    return CommonHelper.getTestFilePath(TEST_FILES.VALID_FILE_DOC);
  },
  get THROTTLED_FILE() {
    return CommonHelper.getTestFilePath(TEST_FILES.THROTTLED_FILE);
  },
  get OVERSIZE_FILE() {
    return CommonHelper.getTestFilePath(TEST_FILES.OVERSIZE_FILE);
  },
};
export const TEST_FILE_MULTIPLE = {
  get VALID_FILES() {
    return [
      CommonHelper.getTestFilePath(TEST_FILES.VALID_FILE_PDF),
      CommonHelper.getTestFilePath(TEST_FILES.VALID_FILE_DOC),
    ];
  },
};
