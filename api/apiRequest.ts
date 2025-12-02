import { HttpMethods } from "../helper/enums";
import { globalConfig } from "../config/globalConfig";
import supertest from "supertest";
import type { APIRequestOptions } from "../types/type";

// Reusable API request function using Supertest.
export const apiRequest = async ({
  endpoint,
  method,
  payload,
  params,
  headers,
}: APIRequestOptions) => {
  let req = supertest(globalConfig.baseUrl)[method](endpoint);
  req = req.auth(globalConfig.username, globalConfig.token);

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
