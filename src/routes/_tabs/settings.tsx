import { createFileRoute } from "@tanstack/react-router";

import { AccountPage } from "#/modules/auth/account-page.tsx";
import { pageTitle } from "#/modules/layout/page-title.ts";

export const Route = createFileRoute("/_tabs/settings")({
  head: () => pageTitle("Réglages"),
  component: AccountPage,
});
