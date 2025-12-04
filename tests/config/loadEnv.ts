import dotenv from "dotenv";
import path from "path";
import { Environments } from "../common/enums";

// Set the environment to EPIC (can also be BUG)
const ENV = Environments.EPIC;
dotenv.config({ path: path.resolve(__dirname, "../../", `.env.${ENV}`) });

// Load common environment variables from .env (BASE_URL, USER_EMAIL, TOKEN)
dotenv.config({ path: path.resolve(__dirname, "../../", ".env") });
export const globalConfig = {
  baseUrl: process.env.BASE_URL as string,
  project: {
    id: process.env.PROJECT_ID as string,
    issueTypeId: process.env.ISSUE_TYPE_ID as string,
  },
  accountId: process.env.ACCOUNT_ID as string,
  credentials: {
    username: process.env.USER_EMAIL as string,
    token: process.env.TOKEN as string,
  },
};
