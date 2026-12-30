import { Result } from "better-result";
import { Suspense, use, useEffect, useMemo } from "react";
import type { ReactNode } from "react";

import { Button } from "#/components/ui/button.tsx";
import {
  createToaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "#/components/ui/toast.tsx";
import { installPrompt } from "#/modules/install/install-prompt.ts";
import { rememberOffer, wasOffered } from "#/modules/install/offered.ts";
import { useMySongs } from "#/modules/songs/my-songs.ts";

const BY_HAND =
  "Ouvre le menu Partager du navigateur, puis touche «\u00A0Sur l’écran d’accueil\u00A0».\nLe micro te sera redemandé à chaque ouverture.";

const SONGS_STAY =
  "L’app ne verra pas tes morceaux\u00A0: ils restent dans le navigateur.";

const toaster = createToaster();

interface OfferProps {
  readonly children: ReactNode;
  readonly description: string;
}

const Offer = ({ children, description }: OfferProps) => {
  useEffect(() => {
    rememberOffer();
    toaster("Installe Music Partner", { description, duration: Infinity });

    return () => {
      toaster.dismiss();
    };
  }, [description]);

  return (
    <ToastRegion toaster={toaster}>
      {() => (
        <Toast variant="card">
          <div className="grid gap-1">
            <ToastTitle />
            <ToastDescription />
          </div>
          <div className="flex justify-end gap-2">{children}</div>
        </Toast>
      )}
    </ToastRegion>
  );
};

const OfferByPrompt = () => {
  const install = use(installPrompt);

  return (
    <Offer description="L’app aura son icône, et s’ouvrira sans la barre du navigateur.">
      <ToastClose>Non merci</ToastClose>
      <ToastAction
        onAction={() => {
          void Result.tryPromise(async () => {
            await install.prompt();
          });
        }}
        render={<Button />}
      >
        Installer
      </ToastAction>
    </Offer>
  );
};

const OfferByHand = () => {
  const songs = useMySongs();
  const description = songs.length > 0 ? `${BY_HAND}\n${SONGS_STAY}` : BY_HAND;

  return (
    <Offer description={description}>
      <ToastClose>Compris</ToastClose>
    </Offer>
  );
};

const isInstalled = () => matchMedia("(display-mode: standalone)").matches;

const wayToInstall = () => {
  if (wasOffered() || isInstalled()) {
    return "none";
  }

  // WARNING: iOS opens no install window from a page. Only its browsers have this property.
  return "standalone" in navigator ? "by-hand" : "prompt";
};

/** Offers once on this device to install the app, where the browser can. Show it only after a finished song. */
export const InstallOffer = () => {
  const way = useMemo(() => wayToInstall(), []);

  return (
    <Suspense fallback={null}>
      {way === "by-hand" && <OfferByHand />}
      {way === "prompt" && <OfferByPrompt />}
    </Suspense>
  );
};
