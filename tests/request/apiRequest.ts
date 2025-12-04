import supertest from "supertest";
import type { APIRequestOptions } from "../common/type";
import { globalConfig } from "../config/loadEnv";
import { HttpMethods } from "../common/enums";

/**
 * Reusable function to perform API requests using Supertest.
 * @param endpoint The API endpoint to send the request to.
 * @param method The HTTP method (GET, POST, PUT, DELETE).
 * @param payload The request body data (used for POST/PUT).
 * @param params Query parameters to append to the request.
 * @param headers Custom headers for the request.
 * @returns The Supertest response object.
 */
export const apiRequest = async ({
  endpoint,
  method,
  payload,
  params,
  headers,
  auth,
}: APIRequestOptions) => {
  let req = supertest(globalConfig.baseUrl)[method](endpoint);
  if (auth) {
    req = req.auth(auth.username, auth.password);
  }
  if (headers && Object.keys(headers).length > 0) {
    req = req.set(headers);
  }
  if (payload) req = req.send(payload);
  if (params) req = req.query(params);

  return req;
};

export const postRequest = async (
  options: Omit<APIRequestOptions, "method">
) => {
  return apiRequest({ ...options, method: HttpMethods.POST });
};

export const getRequest = async (
  options: Omit<APIRequestOptions, "method" | "payload">
) => {
  return apiRequest({ ...options, method: HttpMethods.GET });
};

export const putRequest = async (
  options: Omit<APIRequestOptions, "method">
) => {
  return apiRequest({ ...options, method: HttpMethods.PUT });
};

export const deleteRequest = async (
  options: Omit<APIRequestOptions, "method">
) => {
  return apiRequest({ ...options, method: HttpMethods.DELETE });
};
