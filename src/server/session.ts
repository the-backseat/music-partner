import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { env } from "void/env";

import { getAuth } from "#/server/auth.ts";

export const hasSession = createServerFn({ method: "GET" }).handler(
  async () => {
    if (import.meta.env.DEV && env.DEV_SKIP_AUTH === "true") {
      return true;
    }

    const session = await getAuth().api.getSession({
      headers: getRequestHeaders(),
    });

    return session !== null;
  }
);
