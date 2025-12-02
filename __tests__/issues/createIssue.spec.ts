import Ajv from "ajv";
import addFormats from "ajv-formats";
import type { Response } from "supertest";
import {
  createIssue,
  deleteIssueById,
  getIssueById,
} from "../../api/issue.api";
import { STATUS_CODES } from "../../helper/constants";
import { sampleIssueRequiredFields } from "../../data/data";
import { issueSchema } from "../../schema/issue.schema";

describe("Feature - Create an issue", () => {
  let createdIssue: Response;
  let getData: Response;

  afterAll(async () => {
    // Cleanup: delete created issue after testing
    const res = await deleteIssueById(createdIssue.body.id);
    if (res.statusCode != STATUS_CODES.NO_CONTENT) {
      console.warn("Failed to delete issue. Status:", res.statusCode);
    }
  });

  describe("CI-001: Verify that user can create a new issue with valid required fields", () => {
    it("Create an issue", async () => {
      createdIssue = await createIssue(sampleIssueRequiredFields);
    });

    it("Status code: 201 Created", async () => {
      expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);
    });

    it("Validate response schema", async () => {
      const ajv = new Ajv({ allErrors: true, strict: false });
      addFormats(ajv);
      const validate = ajv.compile(issueSchema);
      const isValid = validate(createdIssue.body);
      if (!isValid) {
        console.error("Schema validation errors:", validate.errors);
      }
      expect(isValid).toBe(true);
    });

    it("GET issue and verify returned data", async () => {
      getData = await getIssueById(createdIssue.body.id);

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
});
