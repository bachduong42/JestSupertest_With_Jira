import supertest from "supertest";
import type { APIRequestOptions } from "../types/types";
import { globalConfig } from "../config/loadEnv";
import { HttpMethods } from "../common/enums";
import { logger } from "../common/logger";

/**
 * Reusable function to perform API requests using Supertest.
 * @param endpoint The API endpoint to send the request to.
 * @param method The HTTP method (GET, POST, PUT, DELETE).
 * @param payload The request body data (used for POST/PUT).
 * @param params Query parameters to append to the request.
 * @param headers Custom headers for the request.
 * @param treatAsPlainText - If true, the response will be buffered and returned as plain text instead of being auto-parsed as JSON
 * @returns The Supertest response object.
 */
export const apiRequest = async ({
  endpoint,
  method,
  payload,
  params,
  headers,
  auth,
  treatAsPlainText,
}: APIRequestOptions) => {
  try {
    let req = supertest(globalConfig.baseUrl)[method](endpoint);

    const hasFiles = payload && Array.isArray(payload.files);

    // Set Authorization header if provided
    if (auth) {
      req = req.set("Authorization", auth);
    }
    // Apply any custom headers before sending the request
    if (headers) {
      Object.entries(headers).forEach(([k, v]) => req.set(k, v));
    }

    if (!hasFiles) {
      // Set Content-Type for JSON payloads
      req = req.set("Content-Type", "application/json");
      if (payload) req = req.send(payload);
    } else {
      // Multipart/form-data request for file uploads
      payload.files.forEach((filePath: string) => {
        req = req.attach("file", filePath);
      });

      // Buffer and parse response as plain text
      if (treatAsPlainText) {
        req = req.buffer(true).parse((res, callback) => {
          res.text = "";
          res.on("data", (chunk) => (res.text += chunk));
          res.on("end", () => callback(null, res.text));
        });
      }
    }

    if (params) req = req.query(params);

    return req;
  } catch (error) {
    if (error instanceof Error) {
      logger.error(`[API Exception] ${method} ${endpoint}`, {
        message: error.message,
        stack: error.stack,
      });
    } else {
      logger.error(`[API Exception] ${method} ${endpoint}`, {
        error: String(error),
      });
    }
    throw error;
  }
};

/**
 * Make a POST request using shared API request helper.
 * @param options - The request options excluding the HTTP method.
 * Includes URL, headers, data, and query parameters.
 * The `method` field is intentionally omitted because it is set internally.
 * @returns The API response from the request helper.
 */
export const postRequest = async (
  options: Omit<APIRequestOptions, "method">
) => {
  return apiRequest({ ...options, method: HttpMethods.POST });
};

/**
 * Make a GET request using shared API request helper.
 * @param options - The request options excluding the HTTP method and payload.
 * Includes URL, headers, and query parameters.
 * @returns The API response from the request helper.
 */
export const getRequest = async (
  options: Omit<APIRequestOptions, "method" | "payload">
) => {
  return apiRequest({ ...options, method: HttpMethods.GET });
};

/**
 * Make a PUT request using shared API request helper.
 * @param options - The request options excluding the HTTP method.
 * Includes URL, headers, and payload for updating resources.
 * The `method` field is intentionally omitted because it is set internally.
 * @returns The API response from the request helper.
 */
export const putRequest = async (
  options: Omit<APIRequestOptions, "method">
) => {
  return apiRequest({ ...options, method: HttpMethods.PUT });
};

/**
 * Make a DELETE request using shared API request helper.
 * @param options - The request options excluding the HTTP method.
 * Includes URL, headers, and optionally query parameters.
 * The `method` field is intentionally omitted because it is set internally.
 * @returns The API response from the request helper.
 */
export const deleteRequest = async (
  options: Omit<APIRequestOptions, "method">
) => {
  return apiRequest({ ...options, method: HttpMethods.DELETE });
};
