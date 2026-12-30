interface InstallPrompt extends Event {
  readonly prompt: () => Promise<void>;
}

const isInstallPrompt = (event: Event): event is InstallPrompt =>
  "prompt" in event;

const received = Promise.withResolvers<InstallPrompt>();

if (!import.meta.env.SSR) {
  // WARNING: the browser sends it once, soon after the load: listen from the first script, not from a component.
  addEventListener("beforeinstallprompt", (event) => {
    if (isInstallPrompt(event)) {
      // WARNING: without this, Chrome on Android shows its own offer on arrival.
      event.preventDefault();
      received.resolve(event);
    }
  });
}

/** Opens the install window of the browser. Never settles in a browser without one, or once the app is installed. */
export const installPrompt = received.promise;
