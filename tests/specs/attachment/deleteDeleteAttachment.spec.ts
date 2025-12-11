import { Response } from "supertest";
import {
  addAttachment,
  deleteAttachmentById,
  deleteIssuesByIds,
  getAttachmentById,
} from "../../common/requestHelper";
import { deleteRequest } from "../../request/apiRequest";
import {
  ERROR_MESSAGES,
  NON_EXISTING_ATTACHMENT_ID,
  PERFORMANCE_THRESHOLDS,
  STATUS_CODES,
} from "../../common/constants";
import { CommonHelper } from "../../common/commonHelper";
import { testFilePath } from "../../data/attachment/payload";

const ENDPOINT_DELETE_ATTACHMENT = "/rest/api/3/attachment";

describe("DELETE - rest/api/3/attachment/{id} - Delete attachment", () => {
  // Variables, auth setup
  let issueId: string;
  let attachmentRes: Response;
  let attachmentId: string;
  const authToken = CommonHelper.getBasicAuthHeader();
  const createdIssueIds: string[] = [];
  const filePath = testFilePath.VALID_PDF;

  //Helper: create issue + upload file + get attachmentId
  beforeEach(async () => {
    issueId = await CommonHelper.createNewIssueForTest();
    createdIssueIds.push(issueId);
    attachmentRes = await addAttachment(issueId, filePath);
    attachmentId = attachmentRes.body[0].id;
  });

  afterAll(async () => {
    await deleteIssuesByIds(createdIssueIds);
  });

  describe("Positive test cases", () => {
    it("DDA-001: Verify that user can delete an attachment ", async () => {
      // Delete the attachment
      const deleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(deleteResponse.statusCode).toBe(STATUS_CODES.NO_CONTENT);

      // Verify attachment is deleted
      const fetchAttachment = await getAttachmentById(attachmentId);

      expect(fetchAttachment.statusCode).toBe(STATUS_CODES.NOT_FOUND);
      expect(fetchAttachment.body).toHaveProperty("errorMessages");
      expect(fetchAttachment.body.errorMessages).toHaveLength(1);
      expect(fetchAttachment.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(attachmentId)
      );
    });

    it(`DDA-002: Verify that attachment deletion response time is under ${PERFORMANCE_THRESHOLDS.DELETE_ATTACHMENT}ms`, async () => {
      const startTime = Date.now();
      // Delete the attachment
      const deleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
        auth: authToken,
      });

      const duration = Date.now() - startTime;
      // Validate status code
      expect(deleteResponse.statusCode).toBe(STATUS_CODES.NO_CONTENT);

      // Performance check
      expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.DELETE_ATTACHMENT);

      // Verify attachment is deleted
      const fetchAttachment = await getAttachmentById(attachmentId);

      expect(fetchAttachment.statusCode).toBe(STATUS_CODES.NOT_FOUND);
      expect(fetchAttachment.body).toHaveProperty("errorMessages");
      expect(fetchAttachment.body.errorMessages).toHaveLength(1);
      expect(fetchAttachment.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(attachmentId)
      );
    });
  });
  describe("Negative test cases", () => {
    it("DDA-003: Verify that user cannot delete a non-existent attachment", async () => {
      const nonExistentAttachmentId = NON_EXISTING_ATTACHMENT_ID;

      // Delete non-existent attachment
      const deleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${nonExistentAttachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(deleteResponse.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(deleteResponse.body).toHaveProperty("errorMessages");
      expect(deleteResponse.body.errorMessages).toHaveLength(1);
      expect(deleteResponse.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(nonExistentAttachmentId.toString())
      );
    });

    it("DDA-004: Verify that user cannot delete an attachment without authentication", async () => {
      // Attempt to delete attachment without auth
      const deleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
      });

      // Validate status code
      expect(deleteResponse.statusCode).toBe(STATUS_CODES.FORBIDDEN);

      // Check error message
      expect(deleteResponse.body).toHaveProperty("errorMessages");
      expect(deleteResponse.body.errorMessages).toHaveLength(1);
      expect(deleteResponse.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.NO_PERMISSION_DELETE_ATTACHMENT(attachmentId)
      );
    });

    it("DDA-005: Verify that user cannot delete an attachment that has already been deleted", async () => {
      // Pre-delete the attachment
      await deleteAttachmentById(attachmentId);

      // Attempt to delete again
      const secondDeleteResponse = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(secondDeleteResponse.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(secondDeleteResponse.body).toHaveProperty("errorMessages");
      expect(secondDeleteResponse.body.errorMessages).toHaveLength(1);
      expect(secondDeleteResponse.body.errorMessages[0]).toBe(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(attachmentId)
      );
    });
  });
});
