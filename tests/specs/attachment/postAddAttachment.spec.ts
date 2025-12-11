import { deleteIssuesByIds, getIssueById } from "../../common/requestHelper";
import supertest from "supertest";
import { postRequest } from "../../request/apiRequest";
import { attachmentSchema } from "../../data/attachment/schema";
import {
  ERROR_MESSAGES,
  STATUS_CODES,
  TEST_FILE_MULTIPLE,
  TEST_FILE_SINGLE,
} from "../../common/constants";
import { globalConfig } from "../../config/loadEnv";
import { CommonHelper as Helper } from "../../common/commonHelper";
jest.setTimeout(30000);

const ENDPOINT_ADD_ATTACHMENT = "/rest/api/3/issue";

describe("POST - v3/api/issue/{issueIdOrKey}/attachments - Add attachment", () => {
  // Variables, auth setup
  let issueId: string;
  const authToken = Helper.getBasicAuthHeader();
  const createdIssueIds: string[] = [];
  const request = supertest(globalConfig.baseUrl);

  afterAll(async () => {
    // Cleanup created issues after all tests
    await deleteIssuesByIds(createdIssueIds);
  });

  describe("Positive test case", () => {
    beforeEach(async () => {
      // Create a new issue before each positive test
      issueId = await Helper.createNewIssueForTest();
      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);
    });

    it("PAA-001: Verify that user can upload a valid file", async () => {
      // Upload a single valid file
      const filePath = TEST_FILE_SINGLE.VALID_PDF;
      const expectedFileName = Helper.getFileNameFromPath(filePath);
      const expectedFileSize = Helper.getFileSize(filePath);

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
      const isSchemaValid = Helper.isSchemaCorrect(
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
      const files = TEST_FILE_MULTIPLE.VALID_FILES;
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
      const isSchemaValid = Helper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate response data
      const expectedNames = Helper.getFileNameFromList(files);
      const actualNames = Helper.getFileNameFromList(responseData.body);
      expect(expectedNames).toEqual(actualNames);

      const expectedSizes = Helper.getFileSizeFromList(files);
      const actualSizes = Helper.getFileSizeFromList(responseData.body);
      expect(expectedSizes).toEqual(actualSizes);

      //  Validate again from fetched issue
      const fetchedIssue = await getIssueById(issueId);
      const fetchedNames = Helper.getFileNameFromList(
        fetchedIssue.body.fields.attachment
      );
      const fetchedSizes = Helper.getFileSizeFromList(
        fetchedIssue.body.fields.attachment
      );
      expect(fetchedNames).toEqual(expectedNames);
      expect(fetchedSizes).toEqual(expectedSizes);
    });

    it("PAA-003: Verify that the user can upload a file with throttled bandwidth", async () => {
      // Upload a file using throttled stream to simulate slow network
      const throttleFile = TEST_FILE_SINGLE.THROTTLED_FILE;
      const bandwidthKBPS = 50;
      const fileSize = Helper.getFileSize(throttleFile);
      const fileName = Helper.getFileNameFromPath(throttleFile);

      // Throttled stream to simulate slow network (50 KB/s)
      const throttledStream = Helper.getThrottledReadStream(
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
      const isSchemaValid = Helper.isSchemaCorrect(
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
      const nonExistentIssueID = Helper.generateRandomID();
      const filePath = TEST_FILE_SINGLE.VALID_DOC;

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
      issueId = await Helper.createNewIssueForTest();
      const filePath = TEST_FILE_SINGLE.OVERSIZE_FILE;
      const fileSize = Helper.getFileSize(filePath);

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
