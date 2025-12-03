import { HttpMethods } from "../helper/enums";
import { globalConfig } from "../config/globalConfig";
import supertest from "supertest";
import type { APIRequestOptions } from "../types/type";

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
  if (
    !headers?.["Content-Type"] &&
    (method === HttpMethods.POST || method === HttpMethods.PUT)
  ) {
    req = req.set("Content-Type", "application/json");
  }
  if (payload) req = req.send(payload);
  if (params) req = req.query(params);

  return req;
};
