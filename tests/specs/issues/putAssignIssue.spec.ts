import { Response } from "supertest";
import {
  assignIssue,
  createIssue,
  deleteIssuesByIds,
  getIssueById,
} from "../../common/requestHelper";
import { Issue } from "../../types/types";
import { putRequest } from "../../request/apiRequest";
import { globalConfig } from "../../config/loadEnv";
import {
  EMPTY_VALUE,
  ERROR_MESSAGES,
  INVALID_ACCOUNT_ID,
  STATUS_CODES,
} from "../../common/constants";
import { CommonHelper } from "../../common/commonHelper";
import faker from "faker";
import { generateIssueWithRequiredFields } from "../../data/issue/payload";

const ENDPOINT_ASSIGN_ISSUE = "/rest/api/3/issue";

describe("PUT - v3/api/issue/{issueIdOrKey}/assignee - Assign issue", () => {
  // Variables, auth setup
  let createdIssue: Response;
  let fetchedIssue: Response;
  let payload: Issue;
  let issueId: string;
  const createdIssueIds: string[] = [];
  const authToken = CommonHelper.getBasicAuthHeader();
  const validAccountId = globalConfig.accountId;

  beforeEach(async () => {
    payload = generateIssueWithRequiredFields();
    createdIssue = await createIssue(payload);
    issueId = createdIssue.body.id;
    createdIssueIds.push(issueId);
  });

  // Extended timeout: Jira delete API is slow and may exceed 5s default.
  afterAll(async () => {
    await deleteIssuesByIds(createdIssueIds);
  }, 20000);

  describe("Positive test cases ", () => {
    it("PAI-001: Verify that user can update the assignee of an issue with a valid user ID", async () => {
      // Send assign issue request
      const response = await putRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${issueId}/assignee`,
        payload: {
          accountId: validAccountId,
        },
        auth: authToken,
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NO_CONTENT);

      // Validate response body
      expect(response.body).toEqual(EMPTY_VALUE);

      // Retrieve issue and verify data
      fetchedIssue = await getIssueById(issueId);
      expect(fetchedIssue.body.id).toBe(issueId);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);
      expect(fetchedIssue.body.fields.assignee.accountId).toBe(validAccountId);
    });

    it("PAI-002: Verify that user can unassign an issue successfully", async () => {
      //  Pre-condition: Assign the issue to a user
      await assignIssue(issueId, validAccountId);

      // Send API request to unassign the issue
      const response = await putRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${issueId}/assignee`,
        payload: {
          accountId: null,
        },
        auth: authToken,
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NO_CONTENT);

      // Validate response body
      expect(response.body).toEqual(EMPTY_VALUE);

      // Retrieve the issue and verify it is unassigned
      fetchedIssue = await getIssueById(issueId);
      expect(fetchedIssue.body.id).toBe(issueId);
      expect(fetchedIssue.body.key).toBe(createdIssue.body.key);
      expect(fetchedIssue.body.self).toBe(createdIssue.body.self);
      expect(fetchedIssue.body.fields.assignee).toBeNull();
    });
  });

  describe("Negative test cases", () => {
    it("PAI-003: Verify that user cannot update the assignee when the user is not found", async () => {
      const invalidAccountUser = INVALID_ACCOUNT_ID;

      //Send API request to assign the issue with invalid account user
      const response = await putRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${issueId}/assignee`,
        payload: {
          accountId: invalidAccountUser,
        },
        auth: authToken,
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(response.body).toHaveProperty("errorMessages");
      expect(response.body.errorMessages).toHaveLength(1);
      expect(response.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_ASSIGN_ISSUE
      );
    });

    it("PAI-004: Verify that user cannot update the assignee when accountId is empty", async () => {
      const emptyAccountId = EMPTY_VALUE;

      //Send API request to assign the issue with invalid account user
      const response = await putRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${issueId}/assignee`,
        payload: {
          accountId: emptyAccountId,
        },
        auth: authToken,
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(response.body).toHaveProperty("errorMessages");
      expect(response.body.errorMessages).toHaveLength(1);
      expect(response.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_ASSIGN_ISSUE
      );
    });

    it("PAI-005: Verify that updating the assignee fails when using a field other than accountId", async () => {
      const name = faker.name.firstName();
      const response = await putRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${issueId}/assignee`,
        payload: {
          name: name,
        },
        auth: authToken,
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.BAD_REQUEST);

      // Check error message
      expect(response.body).toHaveProperty("errorMessages");
      expect(response.body.errorMessages).toHaveLength(1);
      expect(response.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.ACCOUNT_ID_ONLY_IN_GDPR_MODE
      );
    });

    it("PAI-006: Verify that user cannot update the assignee without authentication", async () => {
      const response = await putRequest({
        endpoint: `${ENDPOINT_ASSIGN_ISSUE}/${issueId}/assignee`,
        payload: {
          accountId: validAccountId,
        },
      });

      // Validate status code
      expect(response.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(response.body).toHaveProperty("errorMessages");
      expect(response.body.errorMessages).toHaveLength(1);
      expect(response.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_GET_ISSUE
      );
    });
  });
});
