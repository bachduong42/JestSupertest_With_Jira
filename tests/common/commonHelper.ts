import Ajv from "ajv";
import addFormats from "ajv-formats";
import faker from "faker";
import { globalConfig } from "../config/loadEnv";
import fs from "fs";
import { PassThrough } from "stream";
import { Throttle } from "stream-throttle";
import path from "path";
import { createIssue } from "./requestHelper";
import { Attachment } from "../types/type";
import { Response } from "supertest";
import { generateIssueWithRequiredFields } from "../data/issue/payload";
export class CommonHelper {
  /**
   * Validate if the actual data matches the expected JSON schema.
   * @param expectedSchema - The JSON schema to validate against.
   * @param actualData - The data object to be validated.
   * @returns `true` if data matches the schema, otherwise `false`.
   */
  static isSchemaCorrect(expectedSchema: object, actualData: object): boolean {
    const ajv = new Ajv({ allErrors: true, strict: false });
    addFormats(ajv);
    const validate = ajv.compile(expectedSchema);
    return validate(actualData);
  }
  /**
   * Generate a random issue ID for testing purposes.
   * @returns A random issue ID
   */
  static generateRandomID(): number {
    return faker.datatype.number({ min: 1000, max: 9999 });
  }

  /**
   * Generate Basic Auth header from username and API token.
   * @param username - Jira username/email
   * @param token - Jira API token
   * @returns Authorization header value
   */
  static getBasicAuthHeader(): string {
    const encoded = Buffer.from(
      `${globalConfig.credentials.username}:${globalConfig.credentials.token}`
    ).toString("base64");
    return `Basic ${encoded}`;
  }

  /**
   * Generate a random Jira account ID.
   * @returns A string representing a unique account ID (UUID format)
   */
  static generateAccountId() {
    return faker.datatype.uuid();
  }

  /**
   *  Creates a throttled readable stream from a file to simulate limited network speed.
   * @param {string} filePath - The absolute or relative path to the file to be streamed.
   * @param {number} rateKBps - The maximum transfer rate in kilobytes per second (KB/s).
   * @returns {Readable} - A Readable stream of the file with the specified bandwidth limit applied.
   * @throws Will throw an error if the file at the given path does not exist.
   */
  static getThrottledReadStream(
    filePath: string,
    rateKBps: number
  ): fs.ReadStream {
    const baseStream = fs.createReadStream(filePath);
    const pass = new PassThrough();
    baseStream.pipe(new Throttle({ rate: rateKBps * 1024 })).pipe(pass);

    // Casting to fs.ReadStream will not cause TS error
    return pass as unknown as fs.ReadStream;
  }

  /**
   * Get the full path of a test attachment file by its name
   * @param fileName The name of the file, e.g., "sample.pdf"
   * @returns Full path to the file
   */
  static getTestFilePath = (fileName: string) => {
    return path.join(__dirname, "../data/attachment/", fileName);
  };

  /**
   * Get the file size (in bytes) of a given file path.
   * @param filePath - Path to the file
   * @returns Size of file in bytes
   */
  static getFileSize = (filePath: string): number => {
    return fs.statSync(filePath).size;
  };

  /**
   * Create a new Jira issue using the default payload for testing.
   * @returns The ID of the newly created issue
   */
  static async createNewIssueForTest() {
    const payload = generateIssueWithRequiredFields();
    const issue = await createIssue(payload);
    return issue.body.id;
  }

  /**
   * Parse Jira attachment upload response and return essential fields only.
   * @param response Supertest response object from the attachment API.
   * @returns Array of simplified attachment info { id, filename, size }.
   */
  static parseAttachmentResponse = (response: Response): Attachment[] => {
    const body = response?.body;
    return body.map((item: Attachment) => ({
      id: item.id,
      filename: item.filename,
      size: item.size,
    }));
  };

  /**
   * Compute the expected upload duration (in milliseconds)
   * @param fileSizeBytes - Total size of the file in bytes.
   * @param rateKBps - Upload speed limit in KB/s used during throttling.
   * @returns Expected duration in milliseconds for the upload to complete.
   */
  static getExpectedDuration(fileSizeBytes: number, rateKBps: number) {
    const uploadSpeed = rateKBps * 1024;
    return (fileSizeBytes / uploadSpeed) * 1000;
  }
}
