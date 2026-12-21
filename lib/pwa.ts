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
