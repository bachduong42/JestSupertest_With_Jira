import type { HttpMethods } from "../common/enums";

export interface APIRequestOptions {
  endpoint: string;
  method: HttpMethods;
  payload?: Record<string, any>;
  params?: Record<string, string>;
  headers?: Record<string, string>;
  auth?: string;
  treatAsPlainText?: boolean;
}

export interface Issue {
  fields: {
    issuetype: { id: string };
    project: { id: string };
    summary?: string;
    duedate?: string;
    description?: {
      type: "doc";
      version: number;
      content: Array<{
        type: "paragraph";
        content: Array<{
          type: "text";
          text: string;
        }>;
      }>;
    };
    accountId?: string;
    [key: string]: any;
  };
  update?: Record<string, any>;
}

export interface Attachment {
  id: string;
  filename: string;
  size: number;
  author: {
    accountId: string;
    emailAddress: string;
  };
  [key: string]: unknown;
}

export type OptionalFields = Partial<Issue["fields"]>;
