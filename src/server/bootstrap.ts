import { seedArchive } from "./seed";

const store = globalThis as typeof globalThis & {
  archiveReady?: Promise<void>;
};

export function ensureArchiveReady() {
  store.archiveReady ??= seedArchive().catch((error) => {
    store.archiveReady = undefined;
    throw error;
  });
  return store.archiveReady;
}
