import { late } from "#/modules/layout/late.ts";

const Missing = () => (
  <p className="text-destructive col-span-2" role="alert">
    Cette partie n’est pas arrivée. Vérifie ta connexion, puis recharge la page.
  </p>
);

const loadDeletedToast = async () => {
  const { DeletedToast } = await import("#/modules/editor/deleted-toast.tsx");

  return DeletedToast;
};

const loadDeleteSongButton = async () => {
  const { DeleteSongButton } =
    await import("#/modules/editor/delete-song-button.tsx");

  return DeleteSongButton;
};

const loadFileImport = async () => {
  const { FileImport } = await import("#/modules/editor/file-import.tsx");

  return FileImport;
};

/** Rarely needed at once, and as heavy as the rest of the editor. */
export const DeletedToast = late(loadDeletedToast);
export const DeleteSongButton = late(loadDeleteSongButton, Missing);
export const FileImport = late(loadFileImport, Missing);

/** Fetches them all, so that they are there when a finger asks for one. */
export const loadLateParts = async () => {
  await Promise.allSettled([
    loadDeletedToast(),
    loadDeleteSongButton(),
    loadFileImport(),
  ]);
};
