import { createIssue, deleteIssueById } from "../../common/requestHelper";
import type { Response } from "supertest";
import { getRequest } from "../../request/apiRequest";
import {
  ERROR_MESSAGES,
  INVALID_ISSUE_ID_FORMAT,
  NON_EXISTING_ISSUE_ID,
  STATUS_CODES,
} from "../../common/constants";
import { CommonHelper } from "../../common/commonHelper";
import { getIssueSchema, getIssueSummarySchema } from "../../data/issue/schema";
import { Issue } from "../../types/types";
import { generateIssueWithRequiredFields } from "../../data/issue/payload";

const ENDPOINT_GET_ISSUE = "/rest/api/3/issue";

describe("GET - v3/api/issue/{issueIdOrKey} - Retrieve an issue", () => {
  // Variables, auth setup
  let createdIssue: Response;
  let payload: Issue;
  let issueId: string;
  const authToken = CommonHelper.getBasicAuthHeader();

  // Create issue for testing
  beforeAll(async () => {
    payload = generateIssueWithRequiredFields();
    createdIssue = await createIssue(payload);
    issueId = createdIssue.body.id;
  });

  // Clean up created issue
  afterAll(async () => {
    await deleteIssueById(issueId);
  });

  describe("Positive test cases", () => {
    it("GGI-001: Verify that user can retrieve an issue successfully with a valid issueId", async () => {
      // Send a request get issue
      const fetchedIssue = await getRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${issueId}`,
        auth: authToken,
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response schema using AJV
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        getIssueSchema,
        fetchedIssue.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate system fields
      expect(fetchedIssue.body.id).toBe(issueId);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);

      // Validate input fields
      expect(fetchedIssue.body.fields.summary).toBe(payload.fields.summary);
      expect(fetchedIssue.body.fields.project.id).toBe(
        payload.fields.project.id
      );
      expect(fetchedIssue.body.fields.issuetype.id).toBe(
        payload.fields.issuetype.id
      );
    });

    it("GGI-002: Verify that user can retrieve an issue with a valid issueId and selected optional parameters (fields=summary)", async () => {
      // Send a request get issue
      const fetchedIssue = await getRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${issueId}`,
        auth: authToken,
        params: {
          fields: "summary",
        },
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response schema using AJV
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        getIssueSummarySchema,
        fetchedIssue.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate system fields
      expect(fetchedIssue.body.id).toBe(issueId);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);

      // Validate input fields
      expect(fetchedIssue.body.fields).toEqual({
        summary: payload.fields.summary,
      });
    });
  });

  describe("Negative test cases", () => {
    it("GGI-003: Verify that user cannot retrieve an issue when the issue does not exist", async () => {
      const randomIssueID = NON_EXISTING_ISSUE_ID;
      // Send a request get issue with random issue id
      const fetchedIssue = await getRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${randomIssueID}`,
        auth: authToken,
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(fetchedIssue.body).toHaveProperty("errorMessages");
      expect(fetchedIssue.body.errorMessages.length).toEqual(1);
      expect(fetchedIssue.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_GET_ISSUE
      );
    });

    it("GGI-004: Verify that user cannot retrieve an issue with an invalid issueId format", async () => {
      const invalidIssueId = INVALID_ISSUE_ID_FORMAT;
      // Send a request get issue with invalid issue id format
      const fetchedIssue = await getRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${invalidIssueId}`,
        auth: authToken,
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(fetchedIssue.body).toHaveProperty("errorMessages");
      expect(fetchedIssue.body.errorMessages.length).toEqual(1);
      expect(fetchedIssue.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_GET_ISSUE
      );
    });

    it("GGI-005: Verify that user cannot retrieve an issue without authentication", async () => {
      // Send a request get issue without authentication
      const fetchedIssue = await getRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${issueId}`,
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(fetchedIssue.body).toHaveProperty("errorMessages");
      expect(fetchedIssue.body.errorMessages.length).toEqual(1);
      expect(fetchedIssue.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_GET_ISSUE
      );
    });
  });
});
