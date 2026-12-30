import { Link, useHydrated } from "@tanstack/react-router";
import { cn } from "cn";

import { buttonVariants } from "#/components/ui/button.tsx";

export const SongsButton = () => (
  <Link
    data-hydrated={useHydrated()}
    className={cn(buttonVariants({ size: "touch" }))}
    to="/"
  >
    Voir les morceaux
  </Link>
);
