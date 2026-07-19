"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as { standalone?: boolean }).standalone === true;

    setIsIOS(iOS);
    setIsStandalone(standalone);

    if (standalone) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      const dismissed = localStorage.getItem("pwa-install-dismissed");
      if (!dismissed) setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setShowBanner(false);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem("pwa-install-dismissed", "true");
  };

  if (isStandalone) return null;

  if (isIOS && showBanner) {
    return (
      <div className="fixed bottom-16 sm:bottom-20 left-3 right-3 z-40 lg:hidden animate-slide-up">
        <div className="bg-surface-container-lowest rounded-[20px] shadow-elevation-3 p-4 border border-outline-variant/20">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-[12px] bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[20px] text-primary">install_mobile</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-on-surface">Install PengeluaranAI</p>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Tap <span className="material-symbols-outlined text-[12px] align-middle">ios_share</span> lalu &quot;Add to Home Screen&quot;
              </p>
            </div>
            <button onClick={handleDismiss} className="p-1 rounded-full hover:bg-surface-container-high transition-colors flex-shrink-0">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">close</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showBanner && deferredPrompt) {
    return (
      <div className="fixed bottom-16 sm:bottom-20 left-3 right-3 z-40 lg:hidden animate-slide-up">
        <div className="bg-surface-container-lowest rounded-[20px] shadow-elevation-3 p-4 border border-outline-variant/20">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-[12px] bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[20px] text-primary">install_mobile</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-on-surface">Install PengeluaranAI</p>
              <p className="text-xs text-on-surface-variant mt-0.5">Pasang aplikasi untuk akses lebih cepat</p>
            </div>
            <div className="flex gap-1 flex-shrink-0">
              <button onClick={handleDismiss} className="px-3 py-1.5 rounded-full text-xs font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                Nanti
              </button>
              <button onClick={handleInstall} className="px-3 py-1.5 rounded-full bg-primary text-on-primary text-xs font-medium hover:bg-primary/90 transition-colors">
                Install
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
