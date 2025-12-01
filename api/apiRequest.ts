import type { HttpMethods } from "../helper/enums";
import { globalConfig } from "../config/globalConfig";
import supertest from "supertest";
interface RequestOptions {
  endpoint: string;
  method: HttpMethods;
  payload?: any;
  params?: Record<string, string>;
  headers?: Record<string, string>;
}

export const apiRequest = async ({
  endpoint,
  method,
  payload,
  params,
  headers,
}: RequestOptions) => {
  let req = supertest(globalConfig.baseUrl)[method](endpoint);
  req = req.auth(globalConfig.username, globalConfig.token);

  if (headers) req = req.set(headers);
  if (payload) req = req.send(payload);
  if (params) req = req.query(params);

  return req;
};
