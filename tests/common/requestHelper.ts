import { globalConfig } from "../config/loadEnv";
import { deleteRequest, getRequest, postRequest } from "../request/apiRequest";
import { getBasicAuthHeader } from "./commonHelper";
import { Issue } from "./type";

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
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Failed to create issue:", error);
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
    console.error("Failed to get issue", error);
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
    console.error("Failed to delete issue", error);
    throw error;
  }
};
