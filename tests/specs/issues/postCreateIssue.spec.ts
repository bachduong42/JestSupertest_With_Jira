import type { Response } from "supertest";
import { STATUS_CODES } from "../../common/constants";
import { generatePayLoadIssue } from "../../data/issue/payload";
import { issueSchema } from "../../data/issue/schema";
import { deleteIssueById, getIssueById } from "../../common/requestHelper";
import { checkSchema } from "../../common/commonHelper";
import { apiRequest } from "../../request/apiRequest";
import { HttpMethods } from "../../common/enums";
import { globalConfig } from "../../config/loadEnv";
import faker from "faker";

describe("POST - v3/api/issue - Create an issue", () => {
  let createdIssue: Response;
  let fetchedIssue: Response;
  const ENDPOINT_CREATE_ISSUE = "/rest/api/3/issue";
  const createdIssueIds: string[] = [];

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
      createdIssue = await apiRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        method: HttpMethods.POST,
        payload: payload,
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(createdIssue.body.id);

      // Validate response body schema using AJV
      const isSchemaValid = checkSchema(issueSchema, createdIssue.body);
      expect(isSchemaValid).toBe(true);

      // Retrieve the created issue for field validation
      fetchedIssue = await getIssueById(createdIssue.body.id);

      // Validate system-generated fields
      expect(fetchedIssue.body.id).toBe(createdIssue.body.id);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);

      // Validate required input fields match the payload
      expect(fetchedIssue.body.fields.summary).toBe(payload.fields.summary);
      expect(fetchedIssue.body.fields.project.id).toBe(
        payload.fields.project.id
      );
      expect(fetchedIssue.body.fields.issuetype.id).toBe(
        payload.fields.issuetype.id
      );
    });

    it("CI-002: Verify that user can create a new issue with valid required and optional fields (description, duedate) ", async () => {
      const payload = generatePayLoadIssue({
        description: faker.lorem.paragraph(),
        dueDate: faker.date.future().toISOString().slice(0, 10),
      });
      //  Send request to create a new issue
      createdIssue = await apiRequest({
        endpoint: ENDPOINT_CREATE_ISSUE,
        method: HttpMethods.POST,
        payload: payload,
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Validate status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);

      // Store created issue ID for cleanup after tests
      createdIssueIds.push(createdIssue.body.id);

      // Validate response body schema using AJV
      const isSchemaValid = checkSchema(issueSchema, createdIssue.body);
      expect(isSchemaValid).toBe(true);

      // Retrieve the created issue for field validation
      fetchedIssue = await getIssueById(createdIssue.body.id);

      // Validate system-generated fields
      expect(fetchedIssue.body.id).toBe(createdIssue.body.id);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);

      // Validate required fields from payload
      expect(fetchedIssue.body.fields.summary).toBe(payload.fields.summary);
      expect(fetchedIssue.body.fields.project.id).toBe(
        payload.fields.project.id
      );
      expect(fetchedIssue.body.fields.issuetype.id).toBe(
        payload.fields.issuetype.id
      );

      // Validate optional fields
      expect(fetchedIssue.body.fields.description.content[0]).toEqual(
        payload.fields.description?.content[0]
      );
      expect(fetchedIssue.body.fields.duedate).toBe(payload.fields.duedate);
    });
  });
});
