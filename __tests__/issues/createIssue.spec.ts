import Ajv from "ajv";
import addFormats from "ajv-formats";
import type { Response } from "supertest";
import { STATUS_CODES } from "../../helper/constants";
import { sampleIssueRequiredFields } from "../../data/data";
import { issueSchema } from "../../schema/issue.schema";
import { apiRequest } from "../../api/apiRequest";
import { HttpMethods } from "../../helper/enums";

describe("Feature - Create an issue", () => {
  let createdIssue: Response;
  let getData: Response;

  afterEach(async () => {
    // Cleanup: delete created issue after testing
    const res = await apiRequest({
      endpoint: `/rest/api/3/issue/${createdIssue.body.id}`,
      method: HttpMethods.DELETE,
    });
    if (res.statusCode != STATUS_CODES.NO_CONTENT) {
      console.warn("Failed to delete issue. Status:", res.statusCode);
    }
  });

  it("CI-001: Verify that user can create a new issue with valid required fields", async () => {
    createdIssue = await apiRequest({
      endpoint: "/rest/api/3/issue",
      method: HttpMethods.POST,
      payload: sampleIssueRequiredFields,
    });

    // Check status code
    expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);

    //Schema validation
    const ajv = new Ajv({ allErrors: true, strict: false });
    addFormats(ajv);
    const validate = ajv.compile(issueSchema);
    const isValid = validate(createdIssue.body);
    if (!isValid) {
      console.error("Schema validation errors:", validate.errors);
    }
    expect(isValid).toBe(true);

    //GET issue and verify returned data
    getData = await apiRequest({
      endpoint: `/rest/api/3/issue/${createdIssue.body.id}`,
      method: HttpMethods.GET,
    });
    // verify id, key, self
    expect(getData.body.id).toBe(createdIssue.body.id);
    expect(getData.body.key).toBe(createdIssue.body.key);
    expect(getData.body.self).toBe(createdIssue.body.self);

    // verify input fields
    expect(getData.body.fields.summary).toBe(
      sampleIssueRequiredFields.fields.summary
    );
    expect(getData.body.fields.project.id).toBe(
      sampleIssueRequiredFields.fields.project.id
    );
    expect(getData.body.fields.issuetype.id).toBe(
      sampleIssueRequiredFields.fields.issuetype.id
    );
  });
});
