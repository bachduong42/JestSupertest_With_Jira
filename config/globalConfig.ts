import dotenv from "dotenv";
import path from "path";
import { Environments } from "../helper/enums";

// Set the environment to EPIC (can also be BUG)
const ENV = Environments.EPIC;
dotenv.config({ path: path.resolve(__dirname, `.env.${ENV}`) });

// Load common environment variables from .env (BASE_URL, USER_EMAIL, TOKEN)
dotenv.config({ path: path.resolve(__dirname, ".env") });
export const globalConfig = {
  baseUrl: process.env.BASE_URL as string,
  issueTypeId: process.env.ISSUE_TYPE_ID as string,
  username: process.env.USER_EMAIL as string,
  token: process.env.TOKEN as string,
  projectId: process.env.PROJECT_ID as string,
};
