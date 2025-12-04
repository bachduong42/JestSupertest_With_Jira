import { Response } from "supertest";
import {
  assignIssue,
  createIssue,
  deleteIssueById,
  getIssueById,
} from "../../common/requestHelper";
import { Issue } from "../../common/type";
import { generatePayLoadIssue } from "../../data/issue/payload";
import { apiRequest } from "../../request/apiRequest";
import { globalConfig } from "../../config/loadEnv";
import { HttpMethods } from "../../common/enums";
import { STATUS_CODES } from "../../common/constants";
import { generateAccountId } from "../../common/commonHelper";
import faker from "faker";

describe("PUT - v3/api/issue/{issueIdOrKey}/assignee - Assign issue", () => {
  let createdIssue: Response;
  let fetchedIssue: Response;
  let payload: Issue;
  const ENDPOINT_ASSIGN_ISSUE = "/rest/api/3/issue";
  beforeAll(async () => {
    payload = generatePayLoadIssue();
    createdIssue = await createIssue(payload);
  });

  afterAll(async () => {
    await deleteIssueById(createdIssue.body.id);
  });

  describe("Positive test cases - PUT - v3/api/issue/{issueIdOrKey}/assignee - Assign issue", () => {
    it("AI-001: Verify that user can update the assignee of an issue with a valid user ID", async () => {
      // Send assign issue request
      const response = await apiRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${createdIssue.body.id}/assignee`,
        method: HttpMethods.PUT,
        payload: {
          accountId: globalConfig.accountId,
        },
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NO_CONTENT);
      expect(response.body).toEqual("");

      // Retrieve issue and verify data
      fetchedIssue = await getIssueById(createdIssue.body.id);

      expect(fetchedIssue.body.id).toBe(createdIssue.body.id);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);

      expect(fetchedIssue.body.fields.assignee.accountId).toEqual(
        globalConfig.accountId
      );
    });

    it("AI-002: Verify that user can unassign an issue successfully", async () => {
      //  Pre-condition: Assign the issue to a user
      await assignIssue(createdIssue.body.id, globalConfig.accountId);

      // Send API request to unassign the issue
      const response = await apiRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${createdIssue.body.id}/assignee`,
        method: HttpMethods.PUT,
        payload: {
          accountId: null,
        },
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NO_CONTENT);
      expect(response.body).toEqual("");

      // Retrieve the issue and verify it is unassigned
      fetchedIssue = await getIssueById(createdIssue.body.id);

      expect(fetchedIssue.body.id).toBe(createdIssue.body.id);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);

      expect(fetchedIssue.body.fields.assignee).toBeNull();
    });
  });

  describe("Negative test cases - PUT - v3/api/issue/{issueIdOrKey}/assignee - Assign issue", () => {
    it("AI-003: Verify that user cannot update the assignee when the user is not found", async () => {
      const invalidAccountUser = generateAccountId("invalid");

      //Send API request to assign the issue with invalid account user
      const response = await apiRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${createdIssue.body.id}/assignee`,
        method: HttpMethods.PUT,
        payload: {
          accountId: invalidAccountUser,
        },
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(response.body).toHaveProperty("errorMessages");
      expect(response.body.errorMessages[0]).toEqual(
        "Specified user does not exist or you do not have required permissions"
      );
    });

    it("AI-004: Verify that user cannot update the assignee when accountId is missing", async () => {
      const invalidAccountUser = generateAccountId("missing");

      //Send API request to assign the issue with invalid account user
      const response = await apiRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${createdIssue.body.id}/assignee`,
        method: HttpMethods.PUT,
        payload: {
          accountId: invalidAccountUser,
        },
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(response.body).toHaveProperty("errorMessages");
      expect(response.body.errorMessages[0]).toEqual(
        "Specified user does not exist or you do not have required permissions"
      );
    });

    it("AI-005: Verify that updating the assignee fails when using a field other than accountId", async () => {
      const response = await apiRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${createdIssue.body.id}/assignee`,
        method: HttpMethods.PUT,
        payload: {
          name: faker.name.firstName(),
        },
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.BAD_REQUEST);

      // Check error message
      expect(response.body).toHaveProperty("errorMessages");
      expect(response.body.errorMessages[0]).toEqual(
        "'accountId' must be the only user identifying query parameter in GDPR strict mode."
      );
    });

    it("AI-006: Verify that user cannot update the assignee without authentication", async () => {
      const response = await apiRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${createdIssue.body.id}/assignee`,
        method: HttpMethods.PUT,
        payload: {
          accountId: globalConfig.accountId,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(response.body).toHaveProperty("errorMessages");
      expect(response.body.errorMessages[0]).toEqual(
        "Issue does not exist or you do not have permission to see it."
      );
    });
  });
});
