import type { HttpMethods } from "../helper/enums";

export interface APIRequestOptions {
  endpoint: string;
  method: HttpMethods;
  payload?: any;
  params?: Record<string, string>;
  headers?: Record<string, string>;
  auth?: {
    username: string;
    password: string;
  };
}

export interface Issue {
  fields: {
    issuetype: {
      id: string;
    };
    project: {
      id: string;
    };
    summary: string;
    description?: string;
  };
  update?: Record<string, any>;
}
