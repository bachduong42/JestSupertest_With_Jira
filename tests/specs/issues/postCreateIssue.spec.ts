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
  const path = "/rest/api/3/issue";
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
      //  Create new issue
      createdIssue = await apiRequest({
        endpoint: path,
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

      // Check status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);
      createdIssueIds.push(createdIssue.body.id);

      //Schema validation
      const isSchemaValid = checkSchema(issueSchema, createdIssue.body);
      expect(isSchemaValid).toBe(true);

      //GET issue and verify returned data
      fetchedIssue = await getIssueById(createdIssue.body.id);

      // verify id, key, self
      expect(fetchedIssue.body.id).toBe(createdIssue.body.id);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);

      // verify input fields
      expect(fetchedIssue.body.fields.summary).toBe(payload.fields.summary);
      expect(fetchedIssue.body.fields.project.id).toBe(
        payload.fields.project.id
      );
      expect(fetchedIssue.body.fields.issuetype.id).toBe(
        payload.fields.issuetype.id
      );
    });
  });

  describe("Negative test cases - POST - v3/api/issue - Create an issue", () => {
    it("CI-003: Verify that user cannot create a new issue when the Summary field is missing", async () => {
      const payload = generatePayLoadIssue({
        summary: "",
      });
      // Send request to create a new issue
      createdIssue = await apiRequest({
        endpoint: path,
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

      // Check status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.BAD_REQUEST);
      createdIssueIds.push(createdIssue.body.id);

      //Check error message
      expect(createdIssue.body).toHaveProperty("errors");
      expect(createdIssue.body.errors).toHaveProperty("summary");
      expect(createdIssue.body.errors.summary).toEqual(
        "You must specify a summary of the issue."
      );
    });

    it("CI-004: Verify that user cannot create a new issue when entering an invalid Due date", async () => {
      const payload = generatePayLoadIssue({
        dueDate: "duedate is a string",
      });
      //  Send request to create a new issue
      createdIssue = await apiRequest({
        endpoint: path,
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

      // Check status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.BAD_REQUEST);
      createdIssueIds.push(createdIssue.body.id);

      //Check error message
      expect(createdIssue.body).toHaveProperty("errors");
      expect(createdIssue.body.errors).toHaveProperty("duedate");
      expect(createdIssue.body.errors.duedate).toEqual(
        'The duedate must be of the format "yyyy-MM-dd"'
      );
    });

    it("CI-005: Verify that user cannot create a new issue without authentication", async () => {
      const payload = generatePayLoadIssue();
      //  Send request to create a new issue without authentication
      createdIssue = await apiRequest({
        endpoint: path,
        method: HttpMethods.POST,
        payload: payload,
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Check status code
      expect(createdIssue.statusCode).toBe(STATUS_CODES.UNAUTHORIZED);
      createdIssueIds.push(createdIssue.body.id);

      //Check error message
      expect(createdIssue.body).toHaveProperty("errorMessages");
      expect(createdIssue.body.errorMessages).toContain(
        "You do not have permission to create issues in this project."
      );
    });
  });
});
