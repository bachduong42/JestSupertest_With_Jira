import { globalConfig } from "../config/loadEnv";
import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "../request/apiRequest";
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
    console.error("Failed to delete issue(s)", error);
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
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Failed to delete issue", error);
    throw error;
  }
};
