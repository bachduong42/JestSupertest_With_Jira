import { globalConfig } from "../config/loadEnv";
import { LogLevel } from "./enums";

const isDebug = globalConfig.debug;

export const logger = {
  info: (message: string, data?: any) => {
    if (isDebug) console.log(`[${LogLevel.INFO}] ${message}`, data || "");
  },
  warn: (message: string, data?: any) => {
    if (isDebug) console.warn(`[${LogLevel.WARN}] ${message}`, data || "");
  },
  error: (message: string, data?: any) => {
    if (isDebug) console.error(`[${LogLevel.ERROR}] ${message}`, data || "");
  },
  debug: (message: string, data?: any) => {
    if (isDebug) console.log(`[${LogLevel.DEBUG}] ${message}`, data || "");
  },
};
