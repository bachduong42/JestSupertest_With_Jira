import {
  createNewIssueForTest,
  generateRandomID,
  getBasicAuthHeader,
  getFileSize,
  getTestFilePath,
  getThrottledReadStream,
  isSchemaCorrect,
  parseAttachmentResponse,
} from "../../common/commonHelper";
import { deleteIssuesByIds } from "../../common/requestHelper";
import supertest from "supertest";
import { postRequest } from "../../request/apiRequest";
import { attachmentSchema } from "../../data/attachment/schema";
import {
  ERROR_MESSAGES,
  maxAllowedSize,
  STATUS_CODES,
} from "../../common/constants";
import { globalConfig } from "../../config/loadEnv";

const ENDPOINT_ADD_ATTACHMENT = "/rest/api/3/issue";

describe("POST - v3/api/issue/{issueIdOrKey}/attachments - Add attachment", () => {
  // Variables, endpoints, auth setup
  let issueId: string;

  const authToken = getBasicAuthHeader();
  const createdIssueIds: string[] = [];
  const request = supertest(globalConfig.baseUrl);

  afterAll(async () => {
    // Cleanup created issues after all tests
    await deleteIssuesByIds(createdIssueIds);
  });

  describe("Positive test case", () => {
    beforeEach(async () => {
      // Create a new issue before each positive test
      issueId = await createNewIssueForTest();
      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);
    });

    it("AA-001: Verify that user can upload a valid file", async () => {
      // Upload a single valid file
      const validFileName = "sample.pdf";
      const filePath = getTestFilePath(validFileName);
      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: [filePath],
        },
        auth: authToken,
        headers: { "X-Atlassian-Token": "no-check" },
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate uploaded file name and size
      expect(responseData.body[0].filename).toBe(validFileName);
      const actualFileSize = getFileSize(filePath);
      expect(responseData.body[0].size).toBe(actualFileSize);
    });

    it("AA-002: Verify that user can upload mutiple files", async () => {
      // Upload multiple files
      const files: { name: string; path: string }[] = [
        { name: "sample.pdf", path: getTestFilePath("sample.pdf") },
        { name: "sample.doc", path: getTestFilePath("sample.doc") },
      ];

      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: [files[0]?.path, files[1]?.path],
        },
        auth: authToken,
        headers: { "X-Atlassian-Token": "no-check" },
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Verify uploaded files' names and size
      expect(responseData.body.length).toBe(files.length);

      const extractResponseData = parseAttachmentResponse(responseData);
      const [att1, att2] = extractResponseData;

      expect(att1?.filename).toBe(files[0]?.name);
      expect(att1?.size).toBe(getFileSize(files[0]!.path));

      expect(att2?.filename).toBe(files[1]?.name);
      expect(att2?.size).toBe(getFileSize(files[1]!.path));
    });

    it("AA-003: Verify that the user can upload a file with throttled bandwidth", async () => {
      // Upload a file using throttled stream to simulate slow network
      const throttledFileName = "sample.pdf";
      const filePath = getTestFilePath(throttledFileName);
      // Throttled stream to simulate slow network (50 KB/s)
      const throttledStream = getThrottledReadStream(filePath, 50);

      const responseData = await request
        .post(`${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`)
        .set("X-Atlassian-Token", "no-check")
        .set("Authorization", `${authToken}`)
        .attach("file", throttledStream, throttledFileName);

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Verify uploaded files' names and size
      expect(responseData.body[0].filename).toBe(throttledFileName);
      const actualFileSize = getFileSize(filePath);
      expect(responseData.body[0].size).toBe(actualFileSize);
    });
  });

  describe("Negative test case", () => {
    it("AA-004: Verify that user cannot upload a file to a non-existent issue", async () => {
      // Attempt to upload a file to a non-existent issue
      const nonExistentIssueID = generateRandomID();
      const nonExistentIssueFileName = "sample.pdf";
      const filePath = getTestFilePath(nonExistentIssueFileName);
      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${nonExistentIssueID}/attachments`,
        payload: {
          files: [filePath],
        },
        auth: authToken,
        headers: { "X-Atlassian-Token": "no-check" },
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(responseData.body).toHaveProperty("errorMessages");
      expect(responseData.body.errorMessages.length).toEqual(1);
      expect(responseData.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.NO_PERMISSION_GET_ISSUE
      );
    });

    it("AA-005: Verify that user cannot upload a file larger than Jira’s maximum allowed size(1 GB)", async () => {
      // Create a new issue for testing
      issueId = await createNewIssueForTest();

      // Attempt to upload a file exceeding max size
      const largeFileName = "10mb.pdf";
      const filePath = getTestFilePath(largeFileName);

      const responseData = await request
        .post(`/rest/api/3/issue/${issueId}/attachments`)
        .set("X-Atlassian-Token", "no-check")
        .set("Authorization", authToken)
        .attach("file", filePath)
        .buffer(true)
        .parse((res, callback) => {
          res.text = "";
          res.on("data", (chunk) => (res.text += chunk));
          res.on("end", () => callback(null, res.text));
        });

      // Validate status code
      expect(responseData.status).toBe(STATUS_CODES.BAD_REQUEST);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);

      const fileSize = getFileSize(filePath);
      // Check error message
      expect(responseData.text).toContain(
        ERROR_MESSAGES.ATTACHMENT_EXCEEDS_MAX_SIZE(fileSize, maxAllowedSize)
      );
    });
  });
});
