import { deleteIssuesByIds, getIssueById } from "../../common/requestHelper";
import supertest from "supertest";
import { postRequest } from "../../request/apiRequest";
import { attachmentSchema } from "../../data/attachment/schema";
import {
  ERROR_MESSAGES,
  NON_EXISTING_ISSUE_ID,
  STATUS_CODES,
} from "../../common/constants";
import { globalConfig } from "../../config/loadEnv";
import { CommonHelper } from "../../common/commonHelper";
import { testMultipleFiles, testFilePath } from "../../data/attachment/payload";

// Extend timeout: uploading files (especially large or throttled) can exceed default 5s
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
    // Create a new issue before each positive test and store its ID for cleanup afterwards
    beforeEach(async () => {
      issueId = await CommonHelper.createNewIssueForTest();
      createdIssueIds.push(issueId);
    });

    it("PAA-001: Verify that user can upload a valid file", async () => {
      // Upload a single valid file
      const filePath = testFilePath.VALID_PDF;
      const expectedFileName = CommonHelper.getFileNameFromPath(filePath);
      const expectedFileSize = CommonHelper.getFileSize(filePath);

      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: [filePath],
        },
        auth: authToken,
        headers: { "X-Atlassian-Token": "no-check" },
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.OK);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate response data
      expect(responseData.body).toHaveLength(1);
      expect(responseData.body[0].filename).toBe(expectedFileName);
      expect(responseData.body[0].size).toBe(expectedFileSize);

      // Retrieve issue and verify data
      const fetchedIssue = await getIssueById(issueId);
      const uploadedAttachment = fetchedIssue.body.fields.attachment[0];
      expect(uploadedAttachment.id).toBe(responseData.body[0].id);
      expect(uploadedAttachment.filename).toBe(expectedFileName);
      expect(uploadedAttachment.size).toBe(expectedFileSize);
    });

    it("PAA-002: Verify that user can upload multiple files", async () => {
      const files = testMultipleFiles;

      // Upload multiple files
      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: files,
        },
        auth: authToken,
        headers: { "X-Atlassian-Token": "no-check" },
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.OK);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate response data
      const expectedNames = CommonHelper.getFileNameFromList(files);
      const actualNames = CommonHelper.getFileNameFromList(responseData.body);
      expect(expectedNames).toEqual(actualNames);

      const expectedSizes = CommonHelper.getFileSizeFromList(files);
      const actualSizes = CommonHelper.getFileSizeFromList(responseData.body);
      expect(expectedSizes).toEqual(actualSizes);

      //  Validate again from fetched issue
      const fetchedIssue = await getIssueById(issueId);
      const fetchedAttachments = fetchedIssue.body.fields.attachment;
      const fetchedNames = CommonHelper.getFileNameFromList(fetchedAttachments);
      const fetchedSizes = CommonHelper.getFileSizeFromList(fetchedAttachments);
      const fetchedIds = CommonHelper.getIdsFromList(fetchedAttachments);
      const expectedIds = CommonHelper.getIdsFromList(responseData.body);

      expect(fetchedNames).toEqual(expectedNames);
      expect(fetchedSizes).toEqual(expectedSizes);
      expect(fetchedIds).toEqual(expectedIds);
    });

    it("PAA-003: Verify that the user can upload a file with throttled bandwidth", async () => {
      const filePath = testFilePath.THROTTLED_FILE;
      const bandwidthKBPS = 50;
      const fileSize = CommonHelper.getFileSize(filePath);
      const fileName = CommonHelper.getFileNameFromPath(filePath);

      //  Create a throttled stream (50 KB/s)
      const throttledStream = CommonHelper.getThrottledReadStream(
        filePath,
        bandwidthKBPS
      );

      // Upload file using throttled stream
      const responseData = await request
        .post(`${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`)
        .set("X-Atlassian-Token", "no-check")
        .set("Authorization", `${authToken}`)
        .attach("file", throttledStream, fileName);

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.OK);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate response data
      expect(responseData.body).toHaveLength(1);
      expect(responseData.body[0].filename).toBe(fileName);
      expect(responseData.body[0].size).toBe(fileSize);

      // Retrieve issue and verify data
      const fetchedIssue = await getIssueById(issueId);
      const uploadedAttachment = fetchedIssue.body.fields.attachment[0];
      expect(uploadedAttachment.id).toBe(responseData.body[0].id);
      expect(uploadedAttachment.filename).toBe(fileName);
      expect(uploadedAttachment.size).toBe(fileSize);
    });
  });

  describe("Negative test case", () => {
    it("PAA-004: Verify that user cannot upload a file to a non-existent issue", async () => {
      const filePath = testFilePath.VALID_DOC;

      // Attempt to upload file with non-existent issue
      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${NON_EXISTING_ISSUE_ID}/attachments`,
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
      expect(responseData.body.errorMessages).toHaveLength(1);
      expect(responseData.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.NO_PERMISSION_GET_ISSUE
      );
    });

    it("PAA-005: Verify that user cannot upload a file larger than maximum allowed size(8 MB)", async () => {
      // Create a new issue and prepare oversize file
      issueId = await CommonHelper.createNewIssueForTest();
      const filePath = testFilePath.OVERSIZE_FILE;
      const fileSize = CommonHelper.getFileSize(filePath);

      // Upload oversize file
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

      // Check error message
      expect(responseData.text).toBe(
        ERROR_MESSAGES.ATTACHMENT_EXCEEDS_MAX_SIZE(fileSize)
      );

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);
    });
  });
});
