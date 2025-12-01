import dotenv from "dotenv";
import path from "path";
import { Environments } from "../helper/enums";
import { BASE_URL } from "../helper/constants";

const ENV = Environments.EPIC;
dotenv.config({ path: path.resolve(__dirname, `.env.${ENV}`) });

export const globalConfig = {
  baseUrl: BASE_URL,
  issueTypeId: process.env.ISSUE_TYPE_ID as string,
  username: process.env.USER_EMAIL as string,
  token: process.env.TOKEN as string,
};
