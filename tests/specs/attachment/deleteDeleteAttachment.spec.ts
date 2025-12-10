import { Response } from "supertest";
import {
  addAttachment,
  deleteIssuesByIds,
  deleteMultipleAttachmentByIds,
  getAttachmentById,
} from "../../common/requestHelper";
import {
  createNewIssueForTest,
  generateRandomID,
  getBasicAuthHeader,
  getTestFilePath,
} from "../../common/commonHelper";
import { deleteRequest } from "../../request/apiRequest";
import { ERROR_MESSAGES, STATUS_CODES } from "../../common/constants";

const ENDPOINT_DELETE_ATTACHMENT = "/rest/api/3/attachment";

describe("DELETE - rest/api/3/attachment/{id} - Delete attachment", () => {
  // Variables, auth setup
  let issueId: string;
  let attachmentRes: Response;
  let attachmentId: string;
  const authToken = getBasicAuthHeader();
  const createdIssueIds: string[] = [];

  const files: { name: string; path: string }[] = [
    { name: "sample.pdf", path: getTestFilePath("sample.pdf") },
    { name: "sample.doc", path: getTestFilePath("sample.doc") },
  ];

  //Helper: create issue + upload file + get attachmentId
  beforeEach(async () => {
    issueId = await createNewIssueForTest();
    createdIssueIds.push(issueId);
    attachmentRes = await addAttachment(issueId, files[0]!.path);
    attachmentId = attachmentRes.body[0].id;
  });

  afterAll(async () => {
    await deleteIssuesByIds(createdIssueIds);
  });

  describe("Positive test cases", () => {
    it("DDA-001: Verify that user can delete an attachment ", async () => {
      // Delete attachment
      const deleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(deleteResponse.statusCode).toBe(STATUS_CODES.NO_CONTENT);

      // Verify attachment is deleted
      const getResponse = await getAttachmentById(attachmentId);

      expect(getResponse.statusCode).toBe(STATUS_CODES.NOT_FOUND);
      expect(getResponse.body).toHaveProperty("errorMessages");
      expect(getResponse.body.errorMessages.length).toBe(1);
      expect(getResponse.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(attachmentId)
      );
    });

    it("DDA-002: Verify that user can delete multiple attachment sequentially", async () => {
      // Upload a second attachment
      const secondAttachment = await addAttachment(issueId, files[1]?.path!);
      const secondAttachmentId = secondAttachment.body[0].id;

      // Delete multiple attachments
      const responseDataList = await deleteMultipleAttachmentByIds(
        ENDPOINT_DELETE_ATTACHMENT,
        authToken,
        [attachmentId, secondAttachmentId]
      );

      //  Validate all delete operations return 204
      expect(responseDataList[0]?.statusCode).toBe(STATUS_CODES.NO_CONTENT);
      expect(responseDataList[1]?.statusCode).toBe(STATUS_CODES.NO_CONTENT);

      // Verify both are deleted
      const firstLookup = await getAttachmentById(attachmentId);
      expect(firstLookup.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      const secondLookup = await getAttachmentById(secondAttachmentId);
      expect(secondLookup.statusCode).toBe(STATUS_CODES.NOT_FOUND);
    });
  });
  describe("Negative test cases", () => {
    it("DDA-003: Verify that user cannot delete a non-existent attachment", async () => {
      const nonExistentAttachmentId = generateRandomID();
      const deleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${nonExistentAttachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(deleteResponse.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(deleteResponse.body).toHaveProperty("errorMessages");
      expect(deleteResponse.body.errorMessages.length).toBe(1);
      expect(deleteResponse.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(nonExistentAttachmentId.toString())
      );
    });

    it("DDA-004: Verify that user cannot delete an attachment without authentication", async () => {
      const deleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
      });

      // Validate status code
      expect(deleteResponse.statusCode).toBe(STATUS_CODES.FORBIDDEN);

      // Check error message
      expect(deleteResponse.body).toHaveProperty("errorMessages");
      expect(deleteResponse.body.errorMessages.length).toBe(1);
      expect(deleteResponse.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.NO_PERMISSION_DELETE_ATTACHMENT(attachmentId)
      );
    });

    it("DDA-005: Verify that user cannot delete an attachment that has already been deleted", async () => {
      // PRE-DELETE the attachment
      await deleteMultipleAttachmentByIds(
        ENDPOINT_DELETE_ATTACHMENT,
        authToken,
        [attachmentId]
      );

      // Attempt to delete again
      const secondDeleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(secondDeleteResponse.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(secondDeleteResponse.body).toHaveProperty("errorMessages");
      expect(secondDeleteResponse.body.errorMessages.length).toBe(1);
      expect(secondDeleteResponse.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(attachmentId.toString())
      );
    });
  });
});
