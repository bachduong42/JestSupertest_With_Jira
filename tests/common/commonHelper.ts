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
export function isSchemaCorrect(expectedSchema: object, actualData: object) {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(expectedSchema);
  return validate(actualData);
}
/**
 * Generate a random issue ID for testing purposes.
 * @param type - "valid" to generate a numeric ID, "invalid" to generate an invalid alphanumeric ID with special characters.
 * @returns A number if type is "valid", otherwise a string containing letters, numbers, and special characters.
 */
export function generateIssueID(type: "valid" | "invalid") {
  if (type === "valid") {
    const randomNumber = faker.datatype.number({ min: 1000, max: 9999 });
    return randomNumber;
  } else {
    return faker.random.alphaNumeric(4) + "!@$";
  }
}

/**
 * Get authentication credentials for API requests.
 * @returns an object containing:
 * - username: API username from global configuration
 * - password: API token from global configuration
 */
export function getToken() {
  return {
    username: globalConfig.credentials.username,
    password: globalConfig.credentials.token,
  };
}
