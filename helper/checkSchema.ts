import Ajv from "ajv";
import addFormats from "ajv-formats";
export function checkSchema(expectedSchema: object, actualData: object) {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(expectedSchema);
  return validate(actualData);
}
