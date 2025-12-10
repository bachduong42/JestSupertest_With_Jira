import { LogLevel } from "./enums";

const isDebug = process.env.DEBUG === "true";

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
