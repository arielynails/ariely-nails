"use client";

import { useTranslations } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type DialogRequest =
  | {
      kind: "alert";
      message: string;
      resolve: () => void;
    }
  | {
      kind: "confirm";
      message: string;
      resolve: (value: boolean) => void;
    };

type SiteDialogContextValue = {
  alert: (message: string) => Promise<void>;
  confirm: (message: string) => Promise<boolean>;
};

const SiteDialogContext = createContext<SiteDialogContextValue | null>(null);

export function useSiteDialog(): SiteDialogContextValue {
  const ctx = useContext(SiteDialogContext);
  if (!ctx) {
    throw new Error("useSiteDialog must be used within SiteDialogProvider");
  }
  return ctx;
}

export function SiteDialogProvider({ children }: { children: ReactNode }) {
  const titleId = useId();
  const t = useTranslations("dialog");
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const alert = useCallback((message: string) => {
    return new Promise<void>((resolve) => {
      setRequest({ kind: "alert", message, resolve });
    });
  }, []);

  const confirm = useCallback((message: string) => {
    return new Promise<boolean>((resolve) => {
      setRequest({ kind: "confirm", message, resolve });
    });
  }, []);

  function close() {
    setRequest(null);
  }

  function onConfirm() {
    if (!request) return;
    if (request.kind === "alert") request.resolve();
    else request.resolve(true);
    close();
  }

  function onCancel() {
    if (!request) return;
    if (request.kind === "confirm") request.resolve(false);
    close();
  }

  useEffect(() => {
    if (!request) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (request.kind === "confirm") request.resolve(false);
      setRequest(null);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [request]);

  const overlay =
    request && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4"
            role="presentation"
          >
            <button
              type="button"
              aria-label={t("cancel")}
              className="absolute inset-0 bg-foreground/25 backdrop-blur-sm"
              onClick={() => {
                if (request.kind === "alert") onConfirm();
                else onCancel();
              }}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative w-full max-w-md rounded-2xl border border-pink-muted bg-white/95 p-6 shadow-[0_20px_50px_rgba(232,121,169,0.2)] backdrop-blur-md"
            >
              <p id={titleId} className="text-center text-base leading-relaxed text-foreground sm:text-lg">
                {request.message}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {request.kind === "confirm" && (
                  <button
                    type="button"
                    className="min-h-12 min-w-[6.5rem] rounded-xl border border-pink-muted bg-white px-4 py-2.5 text-base font-medium text-foreground/80 transition hover:bg-pink-soft"
                    onClick={onCancel}
                  >
                    {t("cancel")}
                  </button>
                )}
                <button
                  type="button"
                  className="min-h-12 min-w-[6.5rem] rounded-xl bg-pink-strong px-4 py-2.5 text-base font-semibold text-white shadow-sm transition hover:opacity-95"
                  onClick={onConfirm}
                  autoFocus
                >
                  {request.kind === "confirm" ? t("confirm") : t("ok")}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <SiteDialogContext.Provider value={{ alert, confirm }}>
      {children}
      {overlay}
    </SiteDialogContext.Provider>
  );
}