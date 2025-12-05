import type { Response } from "supertest";
import { ERROR_MESSAGES, STATUS_CODES } from "../../common/constants";
import { generatePayLoadIssue } from "../../data/issue/payload";
import { issueSchema } from "../../data/issue/schema";
import { deleteIssueById, getIssueById } from "../../common/requestHelper";
import { postRequest } from "../../request/apiRequest";
import { getBasicAuthHeader, isSchemaCorrect } from "../../common/commonHelper";
import faker from "faker";
describe("POST - v3/api/issue - Create an issue", () => {
  let createdIssue: Response;
  let fetchedIssue: Response;
  const ENDPOINT_CREATE_ISSUE = "/rest/api/3/issue";
  const createdIssueIds: string[] = [];
  const authToken = getBasicAuthHeader();

  // Cleanup: delete created issues after testing
  afterAll(async () => {
    for (const id of createdIssueIds) {
      await deleteIssueById(id);
    }
  });

  describe("Positive test cases - POST - v3/api/issue - Create an issue", () => {
    it("CI-001: Verify that user can create a new issue with valid required fields", async () => {
      const payload = generatePayLoadIssue();
      // Send request to create a new issue
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: payload,
        auth: authToken,
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(createdIssue.body.id);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(issueSchema, createdIssue.body);
      expect(isSchemaValid).toBe(true);

      // Retrieve created issue and verify data
      fetchedIssue = await getIssueById(createdIssue.body.id);

      const expectedFields = payload.fields;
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

    it("CI-002: Verify that user can create a new issue with valid required and optional fields (description, duedate) ", async () => {
      const payload = generatePayLoadIssue({
        description: faker.lorem.paragraph(),
        dueDate: faker.date.future().toISOString().slice(0, 10),
      });
      //  Send request to create a new issue
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: payload,
        auth: authToken,
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(createdIssue.body.id);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(issueSchema, createdIssue.body);
      expect(isSchemaValid).toBe(true);

      // Retrieve created issue and verify data
      fetchedIssue = await getIssueById(createdIssue.body.id);

      const expectedFields = payload.fields;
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
      expect(fetchedIssue.body.fields.description.content[0]).toEqual(
        expectedFields.description?.content[0]
      );
      expect(fetchedIssue.body.fields.duedate).toBe(expectedFields.duedate);
    });
  });

  describe("Negative test cases - POST - v3/api/issue - Create an issue", () => {
    it("CI-003: Verify that user cannot create a new issue when the Summary field is missing", async () => {
      const payload = generatePayLoadIssue({ summary: "missing" });
      // Send request to create a new issue
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: payload,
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

    it("CI-004: Verify that user cannot create a new issue when entering an invalid Due date", async () => {
      const payload = generatePayLoadIssue({
        dueDate: "duedate is a string",
      });
      //  Send request to create a new issue
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: payload,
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

    it("CI-005: Verify that user cannot create a new issue without authentication", async () => {
      const payload = generatePayLoadIssue();
      //  Send request to create a new issue without authentication
      createdIssue = await postRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        payload: payload,
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.UNAUTHORIZED);

      // Check error message
      expect(createdIssue.body).toHaveProperty("errorMessages");
      expect(fetchedIssue.body.errorMessages.length).toEqual(1);
      expect(createdIssue.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_CREATE_ISSUE
      );
    });
  });
});
