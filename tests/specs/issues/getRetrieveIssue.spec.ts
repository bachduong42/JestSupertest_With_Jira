import { createIssue, deleteIssueById } from "../../common/requestHelper";
import { generateSampleIssue } from "../../data/issue/payload";
import type { Response } from "supertest";
import { apiRequest } from "../../request/apiRequest";
import { HttpMethods } from "../../common/enums";
import { globalConfig } from "../../config/loadEnv";
import { STATUS_CODES } from "../../common/constants";
import { checkSchema } from "../../common/commonHelper";
import { issueGetSchema, issueGetSummarySchema } from "../../data/issue/schema";
import { Issue } from "../../common/type";

describe("GET - v3/api/issue/{issueIdOrKey} - Retrieve an issue", () => {
  let createdIssue: Response;
  let payload: Issue;
  const path = "/rest/api/3/issue";

  beforeAll(async () => {
    payload = generateSampleIssue();
    createdIssue = await createIssue(payload);
  });

  afterAll(async () => {
    await deleteIssueById(createdIssue.body.id);
  });

  describe("Positive test cases - GET - v3/api/issue/{issueIdOrKey} - Retrieve an issue", () => {
    it("GI-001: Verify that user can retrieve an issue successfully with a valid issueId", async () => {
      // Send a request get issue
      const fetchedIssue = await apiRequest({
        endpoint: `${path}/${createdIssue.body.id}`,
        method: HttpMethods.GET,
        auth: {
          username: globalConfig.credentials.username,
          password: globalConfig.credentials.token,
        },
      });

      // Check status code
      expect(fetchedIssue.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Schema validation
      const isSchemaValid = checkSchema(issueGetSchema, createdIssue.body);
      expect(isSchemaValid).toBe(true);

      // Verify data issue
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
});
