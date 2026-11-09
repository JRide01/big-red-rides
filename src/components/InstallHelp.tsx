"use client";

import { useEffect, useState } from "react";

/** Chrome/Android's install event (not in TypeScript's DOM types yet). */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * "Add to Home Screen" help. Android/Chrome get a one-tap Install button;
 * iPhone gets the Share → Add to Home Screen steps (Safari has no install API).
 * Hidden when the app is already running from the home screen.
 */
export function InstallHelp() {
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setIsIOS(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  return (
    <section className="space-y-3 border-t border-line pt-6">
      <h2 className="display text-[24px] text-ink">Get the app</h2>
      <p className="text-[15px]">Put Big Red Rides on your home screen. It opens full-screen with its own icon.</p>
      {prompt ? (
        <button
          type="button"
          onClick={async () => {
            await prompt.prompt();
            await prompt.userChoice;
            setPrompt(null);
          }}
          className="btn bg-brand px-5 py-3 text-[16px] text-white hover:bg-brand-dark"
        >
          Install app
        </button>
      ) : isIOS ? (
        <ol className="list-decimal space-y-1 pl-5 text-[15px]">
          <li>Open this site in <strong className="text-ink">Safari</strong>.</li>
          <li>
            Tap the <strong className="text-ink">Share</strong> button (square with an arrow).
          </li>
          <li>
            Choose <strong className="text-ink">Add to Home Screen</strong>, then <strong className="text-ink">Add</strong>.
          </li>
        </ol>
      ) : (
        <p className="text-[15px]">
          In Chrome, open the <strong className="text-ink">⋮</strong> menu and choose{" "}
          <strong className="text-ink">Add to Home screen</strong> or <strong className="text-ink">Install app</strong>.
        </p>
      )}
    </section>
  );
}
