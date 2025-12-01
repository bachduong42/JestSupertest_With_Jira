import { ENDPOINTS } from "../helper/constants";
import { HttpMethods } from "../helper/enums";
import type { Issue } from "../types/type";
import { apiRequest } from "./apiRequest";

export const createIssue = async (payload: Issue) => {
  try {
    return await apiRequest({
      endpoint: ENDPOINTS.CREATE_ISSUE,
      method: HttpMethods.POST,
      payload,
    });
  } catch (error) {
    console.error("Failed to create issue:", error);
    throw error;
  }
};
