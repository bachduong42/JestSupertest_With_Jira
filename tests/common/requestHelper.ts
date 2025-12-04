import { globalConfig } from "../config/loadEnv";
import { apiRequest } from "../request/apiRequest";
import { HttpMethods } from "./enums";
import { Issue } from "./type";

/**
 * This function uses the API to create a new issue in Jira.
 * @param payload The issue data including required fields such as projectId, summary, and issue type.
 * @returns The created issue data (id, key, self).
 */
export const createIssue = async (payload: Issue) => {
  try {
    return await apiRequest({
      endpoint: "/rest/api/3/issue",
      method: HttpMethods.POST,
      payload,
      auth: {
        username: globalConfig.credentials.username,
        password: globalConfig.credentials.token,
      },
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
    const res = await apiRequest({
      endpoint: `/rest/api/3/issue/${issueId}`,
      method: HttpMethods.GET,
      auth: {
        username: globalConfig.credentials.username,
        password: globalConfig.credentials.token,
      },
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
    return await apiRequest({
      endpoint: `/rest/api/3/issue/${issueId}`,
      method: HttpMethods.DELETE,
      auth: {
        username: globalConfig.credentials.username,
        password: globalConfig.credentials.token,
      },
    });
  } catch (error) {
    console.error("Failed to delete issue", error);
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
    return await apiRequest({
      endpoint: `/rest/api/3/issue/${issueId}/assignee`,
      method: HttpMethods.PUT,
      payload: {
        accountId: accountId,
      },
      auth: {
        username: globalConfig.credentials.username,
        password: globalConfig.credentials.token,
      },
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Failed to delete issue", error);
    throw error;
  }
};
