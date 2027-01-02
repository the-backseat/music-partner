import { defineEnv, string, url } from "void/env";

declare const process: NodeJS.Process;

const dev = import.meta.env?.DEV ?? process.env.NODE_ENV === "development";

const googleCredential = () => (dev ? string().optional() : string());

export default defineEnv({
  BETTER_AUTH_SECRET: string(),
  BETTER_AUTH_URL: url(),
  DEV_SKIP_AUTH: string().optional(),
  GOOGLE_CLIENT_ID: googleCredential(),
  GOOGLE_CLIENT_SECRET: googleCredential(),
});
