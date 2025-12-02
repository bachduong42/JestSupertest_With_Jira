import { createIssue, deleteIssueById, getIssueById } from "../api/issue.api";
import { dataCreateIssueWithRequireField } from "../data/data";
import Ajv from "ajv";
import { issueSchema } from "../schema/issue.schema";
import { STATUS_CODES } from "../helper/constants";
import addFormats from "ajv-formats";
import type { Response } from "supertest";

describe("Feature - Create an issue", () => {
  let createdIssue: Response;
  let getData: Response;
  // afterEach(async () => {
  //   const res = await deleteIssueById(createdIssue.body.id);
  //   console.log(res.statusCode);
  // });
  describe("CI-001: Verify that user can create a new issue with valid required fields", () => {
    // it("Create an issue", async () => {
    //   createdIssue = await createIssue(dataCreateIssueWithRequireField);
    // });
    // it("Status code: 201 Created", async () => {
    //   expect(createdIssue.statusCode).toBe(STATUS_CODES.CREATED);
    // });
    // it("Check schema", async () => {
    //   const ajv = new Ajv({ allErrors: true, strict: false });
    //   addFormats(ajv);
    //   const validate = ajv.compile(issueSchema);
    //   const isValid = validate(createdIssue.body);
    //   if (!isValid) {
    //     console.error("Schema validation errors:", validate.errors);
    //   }
    //   expect(isValid).toBe(true);
    // });
    it("Verify data of the created issue", async () => {
      // getData = await getIssueById(createdIssue.body.id);
      getData = await getIssueById("10159");
      console.log("Get Data: ", getData);
    });
    // it("GET issue - ID/Key/Self match created issue", async () => {
    //   expect(getData.body.id).toBe(createdIssue.body.id);
    //   expect(getData.body.key).toBe(createdIssue.body.key);
    //   expect(getData.body.self).toBe(createdIssue.body.self);
    // });

    // it("GET issue - Summary matches input", async () => {
    //   expect(getData.body.fields.summary).toBe(
    //     dataCreateIssueWithRequireField.fields.summary
    //   );
    // });

    // it("GET issue - Project ID matches input", async () => {
    //   expect(getData.body.fields.project.id).toBe(
    //     dataCreateIssueWithRequireField.fields.project.id
    //   );
    // });

    // it("GET issue - IssueType ID matches input", async () => {
    //   expect(getData.body.fields.issuetype.id).toBe(
    //     dataCreateIssueWithRequireField.fields.issuetype.id
    //   );
    // });
  });
});
