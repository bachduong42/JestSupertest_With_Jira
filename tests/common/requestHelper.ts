import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "../request/apiRequest";
import { getBasicAuthHeader } from "./commonHelper";
import { Issue } from "../types/type";

/**
 * This function uses the API to create a new issue in Jira.
 * @param payload The issue data including required fields such as projectId, summary, and issue type.
 * @returns The created issue data (id, key, self).
 */
export const createIssue = async (payload: Issue) => {
  try {
    return await postRequest({
      endpoint: "/rest/api/3/issue",
      payload,
      auth: getBasicAuthHeader(),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Retrieve a Jira issue by its issue ID.
 * @param issueId The unique ID of the issue to retrieve.
 * @returns The issue data including fields, metadata, and details.
 */
export const getIssueById = async (issueId: string) => {
  try {
    const res = await getRequest({
      endpoint: `/rest/api/3/issue/${issueId}`,
      auth: getBasicAuthHeader(),
    });
    return res;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a Jira issue by its issue ID.
 * @param issueId The unique ID of the issue to be deleted.
 * @returns The API response (expected status: 204 No Content).
 */
export const deleteIssueById = async (issueId: string) => {
  try {
    return await deleteRequest({
      endpoint: `/rest/api/3/issue/${issueId}`,
      auth: getBasicAuthHeader(),
    });
  } catch (error) {
    throw error;
  }
};
/**
 * Delete multiple Jira issues by their IDs.
 * @param issueIds An array of issue IDs to be deleted.
 * @throws Will throw an error if any delete request fails.
 */
export const deleteIssuesByIds = async (issueIds: string[]) => {
  try {
    for (const id of issueIds) {
      await deleteRequest({
        endpoint: `/rest/api/3/issue/${id}`,
        auth: getBasicAuthHeader(),
      });
    }
  } catch (error) {
    throw error;
  }
};

/**
 * Assign a Jira issue to a specific user.
 * @param issueId The unique ID of the issue to be assigned.
 * @param accountId The account ID of the user to whom the issue will be assigned.
 * @returns The API response after assigning the issue (expected status: 204 No Content).
 * @throws Will throw an error if the API request fails.
 */
export const assignIssue = async (issueId: string, accountId: string) => {
  try {
    return await putRequest({
      endpoint: `/rest/api/3/issue/${issueId}/assignee`,
      payload: {
        accountId: accountId,
      },
      auth: getBasicAuthHeader(),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Uploads one file attachments to a Jira issue.
 * @param issueId - The ID or key of the Jira issue to upload attachment to.
 * @param filePath - The local file path of the attachment to upload.
 * @returns A promise resolving with the API response containing uploaded file metadata.
 */
export const addAttachment = async (issueId: string, filePath: string) => {
  try {
    return await postRequest({
      endpoint: `/rest/api/3/issue/${issueId}/attachments`,
      payload: {
        files: [filePath],
      },
      auth: getBasicAuthHeader(),
      headers: { "X-Atlassian-Token": "no-check" },
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Retrieves metadata of a Jira attachment by its ID.
 * @param id - The unique ID of the attachment.
 * @returns A promise resolving with the attachment metadata response.
 */
export const getAttachmentById = async (id: string) => {
  try {
    return await getRequest({
      endpoint: `/rest/api/3/attachment/${id}`,
      auth: getBasicAuthHeader(),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Deletes multiple Jira attachments given a list of attachment IDs.
 * @param ENDPOINT - The base delete endpoint for attachments
 * @param authToken - The authentication token used for the request.
 * @param ids - An array of attachment IDs to be deleted.
 * @returns A promise resolving with an array of delete responses for each attachment.
 */
export const deleteMultipleAttachmentByIds = async (
  ENDPOINT: string,
  authToken: string,
  ids: string[]
) => {
  const responses = [];
  try {
    for (const id of ids) {
      const res = await deleteRequest({
        endpoint: `${ENDPOINT}/${id}`,
        auth: authToken,
      });
      responses.push(res);
    }
    return responses;
  } catch (error) {
    throw error;
  }
};
