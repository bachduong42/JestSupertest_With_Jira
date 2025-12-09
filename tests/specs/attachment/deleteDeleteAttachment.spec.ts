import { Response } from "supertest";
import { generatePayLoadIssue } from "../../data/issue/payload";
import {
  addAttachment,
  createIssue,
  deleteIssuesByIds,
  deleteMultipleAttachmentByIds,
  getAttachmentById,
} from "../../common/requestHelper";
import {
  generateID,
  getBasicAuthHeader,
  getTestFilePath,
} from "../../common/commonHelper";
import { deleteRequest } from "../../request/apiRequest";
import { ERROR_MESSAGES, STATUS_CODES } from "../../common/constants";

const ENDPOINT_DELETE_ATTACHMENT = "/rest/api/3/attachment";

describe("DELETE - rest/api/3/attachment/{id} - Delete attachment", () => {
  let createdIssue: Response;
  let attachmentRes: Response;
  let attachmentId: string;

  const files: { name: string; path: string }[] = [
    { name: "sample.pdf", path: getTestFilePath("sample.pdf") },
    { name: "sample.doc", path: getTestFilePath("sample.doc") },
  ];
  const authToken = getBasicAuthHeader();
  const createdIssueIds: string[] = [];

  //Helper: create issue + upload file + get attachmentId
  beforeEach(async () => {
    const payload = generatePayLoadIssue();
    createdIssue = await createIssue(payload);
    createdIssueIds.push(createdIssue.body.id);

    attachmentRes = await addAttachment(createdIssue.body.id, files[0]!.path);
    attachmentId = attachmentRes.body[0].id;
  });

  afterAll(async () => {
    await deleteIssuesByIds(createdIssueIds);
  });

  describe("Positive test cases", () => {
    it("DA-001: Verify that user can delete an attachment ", async () => {
      // Delete attachment
      const responseData = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.NO_CONTENT);

      // Verify attachment is deleted
      const getResponse = await getAttachmentById(attachmentId);

      expect(getResponse.statusCode).toBe(STATUS_CODES.NOT_FOUND);
      expect(getResponse.body).toHaveProperty("errorMessages");
      expect(getResponse.body.errorMessages.length).toBe(1);
      expect(getResponse.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(attachmentId)
      );
    });

    it("DA-002: Verify that user can delete multiple attachment sequentially", async () => {
      const secondAttachment = await addAttachment(
        createdIssue.body.id,
        files[1]?.path!
      );
      const attachmentId2 = secondAttachment.body[0].id;

      // Delete multiple attachments

      const responseDataList = await deleteMultipleAttachmentByIds(
        ENDPOINT_DELETE_ATTACHMENT,
        authToken,
        [attachmentId, attachmentId2]
      );

      // Validate status code
      responseDataList.forEach((res) => {
        expect(res.statusCode).toBe(STATUS_CODES.NO_CONTENT);
      });

      // Verify both are deleted
      const get1 = await getAttachmentById(attachmentId);
      expect(get1.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      const get2 = await getAttachmentById(attachmentId2);
      expect(get2.statusCode).toBe(STATUS_CODES.NOT_FOUND);
    });
  });
  describe("Negative test cases", () => {
    it("DA-003: Verify that user cannot delete a non-existent attachment", async () => {
      const randomAttachmentId = generateID();
      const responseData = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${randomAttachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(responseData.body.errorMessages.length).toBe(1);
      expect(responseData.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(randomAttachmentId.toString())
      );
    });

    it("DA-004: Verify that user cannot delete an attachment without authentication", async () => {
      const responseData = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.FORBIDDEN);

      // Check error message
      expect(responseData.body.errorMessages.length).toBe(1);
      expect(responseData.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.NO_PERMISSION_DELETE_ATTACHMENT(attachmentId)
      );
    });

    it("DA-005: Verify that user cannot delete an attachment that has already been deleted", async () => {
      // Pre-condition: delete the attachment by id
      await deleteMultipleAttachmentByIds(
        ENDPOINT_DELETE_ATTACHMENT,
        authToken,
        [attachmentId]
      );

      // Delete attachment
      const responseData = await deleteRequest({
        endpoint: `${ENDPOINT_DELETE_ATTACHMENT}/${attachmentId}`,
        auth: authToken,
      });

      // Validate status code
      expect(responseData.statusCode).toBe(STATUS_CODES.NOT_FOUND);

      // Check error message
      expect(responseData.body.errorMessages.length).toBe(1);
      expect(responseData.body.errorMessages[0]).toEqual(
        ERROR_MESSAGES.ATTACHMENT_NOT_EXIST(attachmentId.toString())
      );
    });
  });
});
