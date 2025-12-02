import { HttpMethods } from "../helper/enums";
import type { Issue } from "../types/type";
import { apiRequest } from "./apiRequest";

// Create a new issue with the given payload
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
