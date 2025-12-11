import type { Response } from "supertest";
import { ERROR_MESSAGES, STATUS_CODES } from "../../common/constants";
import { createIssueSchema } from "../../data/issue/schema";
import { deleteIssuesByIds, getIssueById } from "../../common/requestHelper";
import { postRequest } from "../../request/apiRequest";
import { CommonHelper } from "../../common/commonHelper";
import {
  generateIssueMissingSummary,
  generateIssueWithInvalidDueDate,
  generateIssueWithOptionalFields,
  generateIssueWithRequiredFields,
} from "../../data/issue/payload";

const ENDPOINT_CREATE_ISSUE = "/rest/api/3/issue";

describe("POST - v3/api/issue - Create an issue", () => {
  // Variables, auth setup
  let createdIssue: Response;
  let fetchedIssue: Response;
  const createdIssueIds: string[] = [];
  const authToken = CommonHelper.getBasicAuthHeader();

  // Cleanup: delete created issues after testing
  afterAll(async () => {
    await deleteIssuesByIds(createdIssueIds);
  });

  describe("Positive test cases", () => {
    it("PCI-001: Verify that user can create a new issue with valid required fields", async () => {
      const validRequiredPayload = generateIssueWithRequiredFields();
      // Send request to create a new issue
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: validRequiredPayload,
        auth: authToken,
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(createdIssue.body.id);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        createIssueSchema,
        createdIssue.body
      );
      expect(isSchemaValid).toBe(true);

      // Retrieve created issue and verify data
      fetchedIssue = await getIssueById(createdIssue.body.id);

      const expectedFields = validRequiredPayload.fields;
      expect(fetchedIssue.body.id).toBe(createdIssue.body.id);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);
      expect(fetchedIssue.body.fields.summary).toBe(expectedFields.summary);
      expect(fetchedIssue.body.fields.project.id).toBe(
        expectedFields.project.id
      );
      expect(fetchedIssue.body.fields.issuetype.id).toBe(
        expectedFields.issuetype.id
      );
    });

    it("PCI-002: Verify that user can create a new issue with valid required and optional fields (description, duedate) ", async () => {
      const validRequiredAndOptionalPayload = generateIssueWithOptionalFields();

      //  Send request to create a new issue
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: validRequiredAndOptionalPayload,
        auth: authToken,
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(createdIssue.body.id);

      // Validate response body schema
      const isSchemaValid = CommonHelper.isSchemaCorrect(
        createIssueSchema,
        createdIssue.body
      );
      expect(isSchemaValid).toBe(true);

      // Retrieve created issue and verify data
      fetchedIssue = await getIssueById(createdIssue.body.id);

      const expectedFields = validRequiredAndOptionalPayload.fields;
      const actualField = fetchedIssue.body;
      expect(actualField.id).toBe(createdIssue.body.id);
      expect(actualField.key).toBe(createdIssue.body.key);
      expect(actualField.self).toBe(createdIssue.body.self);
      expect(actualField.fields.summary).toBe(expectedFields.summary);
      expect(actualField.fields.project.id).toBe(expectedFields.project.id);
      expect(actualField.fields.issuetype.id).toBe(expectedFields.issuetype.id);
      expect(actualField.fields.description.content[0]).toEqual(
        expectedFields.description?.content[0]
      );
      expect(actualField.fields.duedate).toBe(expectedFields.duedate);
    });
  });

  describe("Negative test cases", () => {
    it("PCI-003: Verify that user cannot create a new issue when the Summary field is missing", async () => {
      const missingSummaryPayload = generateIssueMissingSummary();
      // Send request to create a new issue
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: missingSummaryPayload,
        auth: authToken,
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.BAD_REQUEST);

      // Check error message
      expect(createdIssue.body).toHaveProperty("errors");
      expect(createdIssue.body.errors).toHaveProperty("summary");
      expect(createdIssue.body.errors.summary).toEqual(
        ERROR_MESSAGES.MISSING_SUMMARY
      );
    });

    it("PCI-004: Verify that user cannot create a new issue when entering an invalid Due date", async () => {
      const invalidDueDatePayload = generateIssueWithInvalidDueDate();
      //  Send request to create a new issue
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: invalidDueDatePayload,
        auth: authToken,
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.BAD_REQUEST);

      // Check error message
      expect(createdIssue.body).toHaveProperty("errors");
      expect(createdIssue.body.errors).toHaveProperty("duedate");
      expect(createdIssue.body.errors.duedate).toEqual(
        ERROR_MESSAGES.INVALID_FORMAT_DUEDATE
      );
    });

    it("PCI-005: Verify that user cannot create a new issue without authentication", async () => {
      const validPayloadNoAuth = generateIssueWithRequiredFields();
      //  Send request to create a new issue without authentication
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: validPayloadNoAuth,
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.UNAUTHORIZED);

      // Check error message
      expect(createdIssue.body).toHaveProperty("errorMessages");
      expect(createdIssue.body.errorMessages.length).toEqual(1);
      expect(createdIssue.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_CREATE_ISSUE
      );
    });
  });
});
