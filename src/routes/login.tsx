import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "#/modules/auth/login-page.tsx";
import { pageTitle } from "#/modules/layout/page-title.ts";

const Login = () => <LoginPage failed={Route.useSearch().error === true} />;

export const Route = createFileRoute("/login")({
  head: () => pageTitle("Connexion"),
  component: Login,
  validateSearch: (search) => ("error" in search ? { error: true } : {}),
});
