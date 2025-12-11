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
import { testFileMultiple, testFilePath } from "../../data/attachment/payload";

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
    beforeEach(async () => {
      // Create a new issue before each positive test
      issueId = await CommonHelper.createNewIssueForTest();
      // Store created issue ID for cleanup after tests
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
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate response data
      expect(responseData.body.length).toBe(1);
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
      // Upload multiple files
      const files = testFileMultiple;
      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: files,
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

      // Validate response data
      const expectedNames = CommonHelper.getFileNameFromList(files);
      const actualNames = CommonHelper.getFileNameFromList(responseData.body);
      expect(expectedNames).toEqual(actualNames);

      const expectedSizes = CommonHelper.getFileSizeFromList(files);
      const actualSizes = CommonHelper.getFileSizeFromList(responseData.body);
      expect(expectedSizes).toEqual(actualSizes);

      //  Validate again from fetched issue
      const fetchedIssue = await getIssueById(issueId);
      const fetchedNames = CommonHelper.getFileNameFromList(
        fetchedIssue.body.fields.attachment
      );
      const fetchedSizes = CommonHelper.getFileSizeFromList(
        fetchedIssue.body.fields.attachment
      );
      expect(fetchedNames).toEqual(expectedNames);
      expect(fetchedSizes).toEqual(expectedSizes);
    });

    it("PAA-003: Verify that the user can upload a file with throttled bandwidth", async () => {
      // Upload a file using throttled stream to simulate slow network
      const throttleFile = testFilePath.THROTTLED_FILE;
      const bandwidthKBPS = 50;
      const fileSize = CommonHelper.getFileSize(throttleFile);
      const fileName = CommonHelper.getFileNameFromPath(throttleFile);

      // Throttled stream to simulate slow network (50 KB/s)
      const throttledStream = CommonHelper.getThrottledReadStream(
        throttleFile,
        bandwidthKBPS
      );

      const responseData = await request
        .post(`${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`)
        .set("X-Atlassian-Token", "no-check")
        .set("Authorization", `${authToken}`)
        .attach("file", throttledStream, fileName);

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate response data
      expect(responseData.body.length).toBe(1);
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
      // Attempt to upload a file to a non-existent issue
      const nonExistentIssueID = NON_EXISTING_ISSUE_ID;
      const filePath = testFilePath.VALID_DOC;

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

    it("PAA-005: Verify that user cannot upload a file larger than maximum allowed size(8 MB)", async () => {
      // Create a new issue and prepare file for testing
      issueId = await CommonHelper.createNewIssueForTest();
      const filePath = testFilePath.OVERSIZE_FILE;
      const fileSize = CommonHelper.getFileSize(filePath);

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

      // Check error message
      expect(responseData.text).toBe(
        ERROR_MESSAGES.ATTACHMENT_EXCEEDS_MAX_SIZE(fileSize)
      );
    });
  });
});
