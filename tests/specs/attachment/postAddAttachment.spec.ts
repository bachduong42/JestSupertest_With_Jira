import { Attachment, Issue } from "../../common/type";
import {
  generateIssueID,
  getBasicAuthHeader,
  getTestFilePath,
  getThrottledReadStream,
  isSchemaCorrect,
} from "../../common/commonHelper";
import fs from "fs";
import { generatePayLoadIssue } from "../../data/issue/payload";
import { createIssue, deleteIssuesByIds } from "../../common/requestHelper";
import supertest, { Response } from "supertest";
import { postRequest } from "../../request/apiRequest";
import { attachmentSchema } from "../../data/attachment/schema";
import { ERROR_MESSAGES, STATUS_CODES } from "../../common/constants";
import { globalConfig } from "../../config/loadEnv";
describe("POST - v3/api/issue/{issueIdOrKey}/attachments - Add attachment", () => {
  // Variables, endpoints, auth setup
  let createdIssue: Response;
  let payload: Issue;
  let issueId: string;
  const ENDPOINT_ADD_ATTACHMENT = "/rest/api/3/issue";
  const authToken = getBasicAuthHeader();
  const createdIssueIds: string[] = [];
  const request = supertest(globalConfig.baseUrl);

  beforeAll(async () => {
    // Generate payload for all tests
    payload = generatePayLoadIssue();
  });

  afterAll(async () => {
    // Cleanup created issues after all tests
    await deleteIssuesByIds(createdIssueIds);
  });

  describe("Positive test case", () => {
    beforeEach(async () => {
      // Create a new issue before each positive test
      createdIssue = await createIssue(payload);
      issueId = createdIssue.body.id;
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

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate uploaded file name and author
      expect(responseData.body[0].filename).toBe(validFileName);
      expect(responseData.body[0].author.accountId).toBe(
        globalConfig.accountId
      );
      expect(responseData.body[0].author.emailAddress).toBe(
        globalConfig.credentials.username
      );
    });

    it("AA-002: Verify that user can upload mutiple files", async () => {
      // Upload multiple files
      const primaryFileName = "sample.pdf";
      const secondaryFileName = "sample.doc";
      const primaryFilePath = getTestFilePath(primaryFileName);
      const secondaryFilePath = getTestFilePath(secondaryFileName);

      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: [primaryFilePath, secondaryFilePath],
        },
        auth: authToken,
        headers: { "X-Atlassian-Token": "no-check" },
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Verify uploaded files' names and authors
      expect(responseData.body.length).toBe(2);
      const uploadedFilenames = responseData.body.map(
        (item: Attachment) => item.filename
      );
      expect(uploadedFilenames).toContain(primaryFileName);
      expect(uploadedFilenames).toContain(secondaryFileName);
      responseData.body.forEach((item: Attachment) => {
        expect(item.author.accountId).toBe(globalConfig.accountId);
        expect(item.author.emailAddress).toBe(
          globalConfig.credentials.username
        );
      });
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

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(issueId);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);

      // Verify uploaded files' names and authors
      expect(responseData.body[0].filename).toBe(throttledFileName);
      expect(responseData.body[0].author.accountId).toBe(
        globalConfig.accountId
      );
      expect(responseData.body[0].author.emailAddress).toBe(
        globalConfig.credentials.username
      );
    });
  });

  describe("Negative test case", () => {
    it("AA-004: Verify that user cannot upload a file to a non-existent issue", async () => {
      // Attempt to upload a file to a non-existent issue
      const nonExistentIssueID = generateIssueID();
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
      createdIssue = await createIssue(payload);
      issueId = createdIssue.body.id;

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

      // Check error message
      expect(responseData.text).toContain(
        `Got error while saving attachment: Attachment size: ${
          fs.statSync(filePath).size
        } exceedes max allowed size: 8388608`
      );
    });
  });
});
