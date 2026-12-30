import {
  createRootRoute,
  HeadContent,
  redirect,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import font from "#/fonts/atkinson-hyperlegible-next.woff2?url";
import "#/modules/install/install-prompt.ts";
import { hasSession } from "#/server/session.ts";

import styles from "#/styles.css?url";

const Document = ({ children }: { children: ReactNode }) => (
  <html lang="fr">
    <head>
      <HeadContent />
      <meta
        content="#ffffff"
        media="(prefers-color-scheme: light)"
        name="theme-color"
      />
      <meta
        content="#0a0a0a"
        media="(prefers-color-scheme: dark)"
        name="theme-color"
      />
    </head>
    <body>
      {children}
      <Scripts />
    </body>
  </html>
);

export const Route = createRootRoute({
  beforeLoad: async ({ location }) => {
    const connected = await hasSession();
    const login = location.pathname === "/login";

    if (!connected && !login) {
      redirect({ throw: true, to: "/login" });
    }

    if (connected && login) {
      redirect({ throw: true, to: "/" });
    }
  },
  head: () => ({
    links: [
      { href: styles, rel: "stylesheet" },
      { href: "/icon.svg", rel: "icon", type: "image/svg+xml" },
      { href: "/apple-touch-icon.png", rel: "apple-touch-icon" },
      { href: "/manifest.webmanifest", rel: "manifest" },
      {
        as: "font",
        crossOrigin: "anonymous",
        href: font,
        rel: "preload",
        type: "font/woff2",
      },
    ],
    meta: [
      { charSet: "utf-8" },
      {
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
        name: "viewport",
      },
      { title: "Music Partner" },
    ],
  }),
  shellComponent: Document,
});
