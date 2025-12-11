import { CommonHelper } from "../../common/commonHelper";
import { TEST_FILES } from "../../common/constants";

/**
 * Pre-resolved absolute paths for commonly used test files.
 * These paths are ready to use directly in test cases.
 */
export const testFilePath = {
  VALID_PDF: CommonHelper.getFilePathFromName(TEST_FILES.VALID_FILE_PDF),
  VALID_DOC: CommonHelper.getFilePathFromName(TEST_FILES.VALID_FILE_DOC),
  THROTTLED_FILE: CommonHelper.getFilePathFromName(TEST_FILES.THROTTLED_FILE),
  OVERSIZE_FILE: CommonHelper.getFilePathFromName(TEST_FILES.OVERSIZE_FILE),
};

/**
 * Predefined list of valid files for multi-file upload test cases.
 */
export const testMultipleFiles = [
  CommonHelper.getFilePathFromName(TEST_FILES.VALID_FILE_PDF),
  CommonHelper.getFilePathFromName(TEST_FILES.VALID_FILE_DOC),
];
