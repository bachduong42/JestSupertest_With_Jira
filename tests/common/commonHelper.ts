import Ajv from "ajv";
import addFormats from "ajv-formats";
import faker from "faker";
import { globalConfig } from "../config/loadEnv";
/**
 * Validate if the actual data matches the expected JSON schema.
 * @param expectedSchema - The JSON schema to validate against.
 * @param actualData - The data object to be validated.
 * @returns `true` if data matches the schema, otherwise `false`.
 */
export function isSchemaCorrect(
  expectedSchema: object,
  actualData: object
): boolean {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(expectedSchema);
  return validate(actualData);
}
/**
 * Generate a random issue ID for testing purposes.
 * @returns A random issue ID
 */
export function generateIssueID(): number {
  return faker.datatype.number({ min: 1000, max: 9999 });
}

/**
 * Generate Basic Auth header from username and API token.
 * @param username - Jira username/email
 * @param token - Jira API token
 * @returns Authorization header value
 */
export function getBasicAuthHeader(): string {
  const encoded = Buffer.from(
    `${globalConfig.credentials.username}:${globalConfig.credentials.token}`
  ).toString("base64");
  return `Basic ${encoded}`;
}

/**
 * Generate a random Jira account ID.
 * @returns A string representing a unique account ID (UUID format)
 */
export function generateAccountId() {
  return faker.datatype.uuid();
}
