export function isIosDevice(userAgent: string): boolean {
  return /iPhone|iPad|iPod/i.test(userAgent);
}

export function isStandalone(displayMode: string, navigatorStandalone = false): boolean {
  if (navigatorStandalone) return true;
  return displayMode === "standalone" || displayMode === "minimal-ui" || displayMode === "fullscreen";
}

export function shouldShowInstallHint(input: {
  isIos: boolean;
  standalone: boolean;
  dismissed: boolean;
}): boolean {
  return !input.standalone && !input.dismissed;
}

type ReadableStorage = { getItem(key: string): string | null };
type WritableStorage = { setItem(key: string, value: string): void };

export function safeStorageGet(storage: ReadableStorage | null, key: string): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function safeStorageSet(storage: WritableStorage | null, key: string, value: string): void {
  if (!storage) return;
  try {
    storage.setItem(key, value);
  } catch {
    // Storage can be blocked or full; the hint simply reappears next time.
  }
}
