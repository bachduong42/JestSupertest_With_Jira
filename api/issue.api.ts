import { ENDPOINTS } from "../helper/constants";
import { HttpMethods } from "../helper/enums";
import type { Issue } from "../types/type";
import { apiRequest } from "./apiRequest";

export const createIssue = async (payload: Issue) => {
  try {
    return await apiRequest({
      endpoint: "/rest/api/3/issue",
      method: HttpMethods.POST,
      payload,
    });
  } catch (error) {
    console.error("Failed to create issue:", error);
    throw error;
  }
};

export const getIssueById = async (issueId: string) => {
  try {
    const res = await apiRequest({
      endpoint: `/rest/api/3/issue/${issueId}`,
      method: HttpMethods.GET,
    });
    return res;
  } catch (error) {
    console.error("Failed to get issue", error);
    throw error;
  }
};

export const deleteIssueById = async (issueId: string) => {
  try {
    return await apiRequest({
      endpoint: `/rest/api/3/issue/${issueId}`,
      method: HttpMethods.DELETE,
    });
  } catch (error) {
    console.error("Failed to delete issue", error);
    throw error;
  }
};
