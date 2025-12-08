import { Issue } from "../../common/type";
import { getBasicAuthHeader, isSchemaCorrect } from "../../common/commonHelper";
import { generatePayLoadIssue } from "../../data/issue/payload";
import { createIssue, deleteIssueById } from "../../common/requestHelper";
import { Response } from "supertest";
import { postRequest } from "../../request/apiRequest";
import path from "path";
import {
  attachmentListSchema,
  attachmentSchema,
} from "../../data/attachment/schema";
import { STATUS_CODES } from "../../common/constants";
describe("POST - v3/api/issue/{issueIdOrKey}/attachments - Add attachment", () => {
  let createdIssue: Response;
  let payload: Issue;
  let issueId: string;
  const ENDPOINT_ADD_ATTACHMENT = "/rest/api/3/issue";
  const authToken = getBasicAuthHeader();

  beforeAll(async () => {
    payload = generatePayLoadIssue();
    createdIssue = await createIssue(payload);
    issueId = createdIssue.body.id;
  });

  afterAll(async () => {
    await deleteIssueById(issueId);
  });

  describe("Positive test case", () => {
    it("AA-001: Verify that user can upload a valid file", async () => {
      const filePath = path.join(__dirname, "../../data/sample.pdf");
      const responseData = await postRequest({
        endpoint: `${ENDPOINT_ADD_ATTACHMENT}/${issueId}/attachments`,
        payload: {
          files: [filePath],
        },
        auth: getBasicAuthHeader(),
        headers: { "X-Atlassian-Token": "no-check" },
      });
      console.log("Line 38,", responseData.body);
      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.SUCCESS);

      // Validate response body schema
      const isSchemaValid = isSchemaCorrect(
        attachmentSchema,
        responseData.body
      );
      expect(isSchemaValid).toBe(true);
    });
  });
});
