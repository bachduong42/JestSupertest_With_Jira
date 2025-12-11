import { deleteIssuesByIds, getIssueById } from "../../common/requestHelper";
import supertest from "supertest";
import { postRequest } from "../../request/apiRequest";
import { attachmentSchema } from "../../data/attachment/schema";
import {
  ERROR_MESSAGES,
  STATUS_CODES,
  TEST_FILE_PATHS,
  TEST_FILES,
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
      const pdfFile = {
        name: TEST_FILES.VALID_FILE_PDF,
        path: TEST_FILE_PATHS.VALID_PDF,
      };
      const fileSize = CommonHelper.getFileSize(pdfFile.path);

      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: [pdfFile.path],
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
      expect(responseData.body[0].filename).toBe(pdfFile.name);
      expect(responseData.body[0].size).toBe(fileSize);

      // Retrieve issue and verify data
      const fetchedIssue = await getIssueById(issueId);

      const uploadedAttachment = fetchedIssue.body.fields.attachment[0];

      expect(uploadedAttachment.id).toBe(responseData.body[0].id);
      expect(uploadedAttachment.filename).toBe(pdfFile.name);
      expect(uploadedAttachment.size).toBe(fileSize);
    });

    it("PAA-002: Verify that user can upload multiple files", async () => {
      // Upload multiple files
      const pdfFile = {
        name: TEST_FILES.VALID_FILE_PDF,
        path: TEST_FILE_PATHS.VALID_PDF,
      };
      const docFile = {
        name: TEST_FILES.VALID_FILE_DOC,
        path: TEST_FILE_PATHS.VALID_DOC,
      };
      const pdfSize = CommonHelper.getFileSize(pdfFile.path);
      const docSize = CommonHelper.getFileSize(docFile.path);

      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: [pdfFile.path, docFile.path],
        },
        auth: authToken,
        headers: { "X-Atlassian-Token": "no-check" },
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);
      expect(responseData.body).toHaveLength(2);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // === Verify response body ===
      const [pdfResponse, docResponse] = responseData.body;

      // File 1
      expect(pdfResponse.filename).toBe(pdfFile.name);
      expect(pdfResponse.size).toBe(pdfSize);

      // File 2
      expect(docResponse.filename).toBe(docFile.name);
      expect(docResponse.size).toBe(docSize);

      // Retrieve issue and verify data
      const fetchedIssue = await getIssueById(issueId);
      const [attPdf, attDoc] = fetchedIssue.body.fields.attachment;

      const pdfOnIssue = attPdf.filename === pdfFile.name ? attPdf : attDoc;
      const docOnIssue = attPdf.filename === docFile.name ? attPdf : attDoc;

      expect(pdfOnIssue.id).toBe(responseData.body[0].id);
      expect(docOnIssue.id).toBe(responseData.body[1].id);

      expect(pdfOnIssue.filename).toBe(pdfFile.name);
      expect(pdfOnIssue.size).toBe(pdfSize);
      expect(docOnIssue.filename).toBe(docFile.name);
      expect(docOnIssue.size).toBe(docSize);
    });

    it("PAA-003: Verify that the user can upload a file with throttled bandwidth", async () => {
      // Upload a file using throttled stream to simulate slow network
      const throttleFile = {
        name: TEST_FILES.THROTTLED_FILE,
        path: TEST_FILE_PATHS.THROTTLED_FILE,
      };
      const bandwidthKBPS = 50;
      const fileSize = CommonHelper.getFileSize(throttleFile.path);

      // Throttled stream to simulate slow network (50 KB/s)
      const throttledStream = CommonHelper.getThrottledReadStream(
        throttleFile.path,
        bandwidthKBPS
      );

      const responseData = await request
        .post(`${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`)
        .set("X-Atlassian-Token", "no-check")
        .set("Authorization", `${authToken}`)
        .attach("file", throttledStream, throttleFile.name);

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Verify uploaded files' names and size
      expect(responseData.body[0].filename).toBe(throttleFile.name);
      expect(responseData.body[0].size).toBe(fileSize);
    });
  });

  describe("Negative test case", () => {
    it("PAA-004: Verify that user cannot upload a file to a non-existent issue", async () => {
      // Attempt to upload a file to a non-existent issue
      const nonExistentIssueID = CommonHelper.generateRandomID();
      const filePath = TEST_FILE_PATHS.VALID_DOC;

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
      // Create a new issue and prepare file for testing
      issueId = await CommonHelper.createNewIssueForTest();
      const filePath = TEST_FILE_PATHS.OVERSIZE_FILE;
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
