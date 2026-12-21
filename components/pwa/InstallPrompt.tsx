"use client";

import { useEffect, useState } from "react";
import { isIosDevice, isStandalone, safeStorageGet, safeStorageSet, shouldShowInstallHint } from "@/lib/pwa";

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void> };

const DISMISS_KEY = "athar-install-dismissed";

function getStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export default function InstallPrompt() {
  const [isIos, setIsIos] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setDismissed(safeStorageGet(getStorage(), DISMISS_KEY) === "1");
    setIsIos(isIosDevice(navigator.userAgent));
    setStandalone(
      isStandalone(
        window.matchMedia("(display-mode: standalone)").matches ? "standalone" : "browser",
        (navigator as Navigator & { standalone?: boolean }).standalone === true
      )
    );
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const dismiss = () => {
    safeStorageSet(getStorage(), DISMISS_KEY, "1");
    setDismissed(true);
  };

  const canShow = promptEvent || isIos;
  if (!canShow || !shouldShowInstallHint({ isIos, standalone, dismissed })) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-white/10 bg-[#0b0e13]/95 p-4 shadow-2xl backdrop-blur md:right-auto md:max-w-sm">
      <p className="text-sm font-semibold text-ink-900">ثبّت تطبيق أثر</p>
      <p className="mt-1 text-xs leading-6 text-ink-500">
        {isIos
          ? 'اضغط زر المشاركة في Safari ثم "إضافة إلى الشاشة الرئيسية".'
          : "افتح أثر من شاشة جهازك بضغطة واحدة."}
      </p>
      <div className="mt-3 flex gap-2">
        {!isIos && promptEvent ? (
          <button type="button" className="btn-primary flex-1" onClick={() => promptEvent.prompt()}>
            تثبيت
          </button>
        ) : null}
        <button type="button" className="btn-secondary flex-1" onClick={dismiss}>
          لاحقًا
        </button>
      </div>
    </div>
  );
}
