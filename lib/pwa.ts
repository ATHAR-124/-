export function isIosDevice(userAgent: string): boolean {
  return /iPhone|iPad|iPod/i.test(userAgent);
}

// iPadOS 13+ reports a desktop Safari user agent, so touch points are needed to tell it apart.
export function isIosInstallable(userAgent: string, maxTouchPoints: number): boolean {
  if (isIosDevice(userAgent)) return true;
  return /Macintosh/i.test(userAgent) && maxTouchPoints > 1;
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

const INSTALL_HIDDEN_PATHS = ["/admin", "/login", "/register"];

export function shouldShowInstallPromptOnPath(pathname: string): boolean {
  return !INSTALL_HIDDEN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
