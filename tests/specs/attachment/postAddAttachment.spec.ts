import { deleteIssuesByIds } from "../../common/requestHelper";
import supertest from "supertest";
import { postRequest } from "../../request/apiRequest";
import { attachmentSchema } from "../../data/attachment/schema";
import {
  ERROR_MESSAGES,
  MAX_ALLOWED_SIZE,
  STATUS_CODES,
} from "../../common/constants";
import { globalConfig } from "../../config/loadEnv";
import { CommonHelper } from "../../common/commonHelper";
jest.setTimeout(30000);

const ENDPOINT_ADD_ATTACHMENT = "/rest/api/3/issue";

describe("POST - v3/api/issue/{issueIdOrKey}/attachments - Add attachment", () => {
  // Variables, auth setup
  let issueId: string;
  const authToken = CommonHelper.getBasicAuthHeader();
  const createdIssueIds: string[] = [];
  const request = supertest(globalConfig.baseUrl);

  afterAll(async () => {
    // Cleanup created issues after all tests
    await deleteIssuesByIds(createdIssueIds);
  });

  describe("Positive test case", () => {
    beforeEach(async () => {
      // Create a new issue before each positive test
      issueId = await CommonHelper.createNewIssueForTest();
      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);
    });

    it("PAA-001: Verify that user can upload a valid file", async () => {
      // Upload a single valid file
      const validFileName = "sample.pdf";
      const filePath = CommonHelper.getTestFilePath(validFileName);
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
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate uploaded file name and size
      expect(responseData.body.length).toBe(1);
      expect(responseData.body[0].filename).toBe(validFileName);
      const actualFileSize = CommonHelper.getFileSize(filePath);
      expect(responseData.body[0].size).toBe(actualFileSize);
    });

    it("PAA-002: Verify that user can upload multiple files", async () => {
      // Upload multiple files
      const files: { name: string; path: string }[] = [
        {
          name: "sample.pdf",
          path: CommonHelper.getTestFilePath("sample.pdf"),
        },
        {
          name: "sample.doc",
          path: CommonHelper.getTestFilePath("sample.doc"),
        },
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
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Verify uploaded files' names and size
      expect(responseData.body.length).toBe(files.length);

      const extractResponseData =
        CommonHelper.parseAttachmentResponse(responseData);
      const [pdfAttachment, docAttachment] = extractResponseData;

      expect(pdfAttachment?.filename).toBe(files[0]?.name);
      expect(pdfAttachment?.size).toBe(
        CommonHelper.getFileSize(files[0]!.path)
      );

      expect(docAttachment?.filename).toBe(files[1]?.name);
      expect(docAttachment?.size).toBe(
        CommonHelper.getFileSize(files[1]!.path)
      );
    });

    it("PAA-003: Verify that the user can upload a file with throttled bandwidth", async () => {
      // Upload a file using throttled stream to simulate slow network
      const throttledFileName = "1mb.pdf";
      const bandwidthKBPS = 50;
      const filePath = CommonHelper.getTestFilePath(throttledFileName);
      // Throttled stream to simulate slow network (50 KB/s)
      const throttledStream = CommonHelper.getThrottledReadStream(
        filePath,
        bandwidthKBPS
      );

      const uploadStartTime = Date.now();

      const responseData = await request
        .post(`${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`)
        .set("X-Atlassian-Token", "no-check")
        .set("Authorization", `${authToken}`)
        .attach("file", throttledStream, throttledFileName);

      const uploadDuration = Date.now() - uploadStartTime;
      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Verify uploaded files' names and size
      expect(responseData.body[0].filename).toBe(throttledFileName);
      const actualFileSize = CommonHelper.getFileSize(filePath);
      expect(responseData.body[0].size).toBe(actualFileSize);

      const expectedDurationMs = CommonHelper.getExpectedDuration(
        actualFileSize,
        bandwidthKBPS
      );
      expect(uploadDuration).toBeGreaterThanOrEqual(expectedDurationMs * 0.9);
    });
  });

  describe("Negative test case", () => {
    it("PAA-004: Verify that user cannot upload a file to a non-existent issue", async () => {
      // Attempt to upload a file to a non-existent issue
      const nonExistentIssueID = CommonHelper.generateRandomID();
      const fileName = "sample.pdf";
      const filePath = CommonHelper.getTestFilePath(fileName);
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

    it("PAA-005: Verify that user cannot upload a file larger than Jira’s maximum allowed size(8 MB)", async () => {
      // Create a new issue for testing
      issueId = await CommonHelper.createNewIssueForTest();

      // Attempt to upload a file exceeding max size
      const largeFileName = "10mb.pdf";
      const filePath = CommonHelper.getTestFilePath(largeFileName);

      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: [filePath],
        },
        auth: authToken,
        headers: { "X-Atlassian-Token": "no-check" },
        treatAsPlainText: true, // Needed because Jira returns text/plain for file upload responses
      });

      // Validate status code
      expect(responseData.status).toBe(STATUS_CODES.BAD_REQUEST);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);

      const fileSize = CommonHelper.getFileSize(filePath);
      // Check error message
      expect(responseData.text).toContain(
        ERROR_MESSAGES.ATTACHMENT_EXCEEDS_MAX_SIZE(fileSize, MAX_ALLOWED_SIZE)
      );
    });
  });
});
