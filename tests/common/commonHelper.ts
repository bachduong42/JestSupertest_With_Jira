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

export function generateIssueID(type: "valid" | "invalid") {
  if (type === "valid") {
    const randomNumber = faker.datatype.number({ min: 1000, max: 9999 });
    return randomNumber;
  } else {
    return faker.random.alphaNumeric(4) + "!@$";
  }
}
