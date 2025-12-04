import { Response } from "supertest";
import {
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

      expect(fetchedIssue.body.assignee.accountId).toEqual(
        globalConfig.accountId
      );
    });
  });
});
