import { createIssue, deleteIssueById } from "../../common/requestHelper";
import { generatePayLoadIssue } from "../../data/issue/payload";
import type { Response } from "supertest";
import { apiRequest } from "../../request/apiRequest";
import { HttpMethods } from "../../common/enums";
import { globalConfig } from "../../config/loadEnv";
import { STATUS_CODES } from "../../common/constants";
import { generateIssueID, isSchemaCorrect } from "../../common/commonHelper";
import { issueGetSchema, issueGetSummarySchema } from "../../data/issue/schema";
import { Issue } from "../../common/type";

describe("GET - v3/api/issue/{issueIdOrKey} - Retrieve an issue", () => {
  let createdIssue: Response;
  let payload: Issue;
  const ENDPOINT_GET_ISSUE = "/rest/api/3/issue";

  // Create issue for testing
  beforeAll(async () => {
    payload = generatePayLoadIssue();
    createdIssue = await createIssue(payload);
  });

  // Clean up created issue
  afterAll(async () => {
    await deleteIssueById(createdIssue.body.id);
  });

  describe("Positive test cases - GET - v3/api/issue/{issueIdOrKey} - Retrieve an issue", () => {
    it("GI-001: Verify that user can retrieve an issue successfully with a valid issueId", async () => {
      // Send a request get issue
      const fetchedIssue = await apiRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${createdIssue.body.id}`,
        method: HttpMethods.GET,
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response schema using AJV
      const isSchemaValid = isSchemaCorrect(issueGetSchema, fetchedIssue.body);
      expect(isSchemaValid).toBe(true);

      // Validate system fields
      expect(fetchedIssue.body.id).toBe(createdIssue.body.id);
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

    it("GI-002: Verify that user can retrieve an issue with a valid issueId and selected optional parameters (fields, expand)", async () => {
      // Send a request get issue
      const fetchedIssue = await apiRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${createdIssue.body.id}`,
        method: HttpMethods.GET,
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
        params: {
          fields: "summary",
          expand: "schema",
        },
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response schema using AJV
      const isSchemaValid = isSchemaCorrect(
        issueGetSummarySchema,
        fetchedIssue.body
      );
      expect(isSchemaValid).toBe(true);

      // Validate system fields
      expect(fetchedIssue.body.id).toBe(createdIssue.body.id);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);

      // Validate input fields
      expect(fetchedIssue.body.fields.summary).toBe(payload.fields.summary);
    });
  });

  describe("Negative test cases - GET - v3/api/issue/{issueIdOrKey} - Retrieve an issue", () => {
    it("GI-003: Verify that user cannot retrieve an issue when the issue does not exist", async () => {
      const randomIssueID = generateIssueID("valid");
      // Send a request get issue with random issue id
      const fetchedIssue = await apiRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${randomIssueID}`,
        method: HttpMethods.GET,
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(fetchedIssue.body).toHaveProperty("errorMessages");
      expect(fetchedIssue.body.errorMessages[0]).toBe(
        "Issue does not exist or you do not have permission to see it."
      );
    });

    it("GI-004: Verify that user cannot retrieve an issue with an invalid issueId format", async () => {
      const randomIssueID = generateIssueID("invalid");
      // Send a request get issue with invalid issue id format
      const fetchedIssue = await apiRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${randomIssueID}`,
        method: HttpMethods.GET,
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(fetchedIssue.body).toHaveProperty("errorMessages");
      expect(fetchedIssue.body.errorMessages[0]).toBe(
        "Issue does not exist or you do not have permission to see it."
      );
    });

    it("GI-005: Verify that user cannot retrieve an issue without authentication", async () => {
      // Send a request get issue without authentication
      const fetchedIssue = await apiRequest({
        endpoint: `${ENDPOINT_GET_ISSUE}/${createdIssue.body.id}`,
        method: HttpMethods.GET,
      });

      // Validate status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(fetchedIssue.body).toHaveProperty("errorMessages");
      expect(fetchedIssue.body.errorMessages[0]).toBe(
        "Issue does not exist or you do not have permission to see it."
      );
    });
  });
});
