import Ajv from "ajv";
import addFormats from "ajv-formats";
import faker from "faker";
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

export function generateAccountId(type: "invalid" | "missing") {
  if (type === "invalid") {
    return faker.datatype.uuid();
  } else {
    return "";
  }
}
