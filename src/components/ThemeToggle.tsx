"use client";

import { useSyncExternalStore } from "react";

// The theme lives on <html>'s class list (set pre-paint by an inline script in
// the root layout). We read it via useSyncExternalStore - the blessed way to
// subscribe to external/DOM state - and fire a custom event on toggle so the
// store re-reads.

function subscribe(callback: () => void) {
  window.addEventListener("themechange", callback);
  return () => window.removeEventListener("themechange", callback);
}

function getSnapshot() {
  return document.documentElement.classList.contains("light");
}

function getServerSnapshot() {
  return false; // server renders the default (dark) theme
}

export function ThemeToggle() {
  const light = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !light;
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("theme", next ? "light" : "dark");
    } catch {
      // ignore storage errors (private mode, etc.)
    }
    window.dispatchEvent(new Event("themechange"));
  }

  return (
    <button
      onClick={toggle}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      title={light ? "Switch to dark theme" : "Switch to light theme"}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-sm hover:border-muted"
    >
      {light ? "☾" : "☀"}
    </button>
  );
}
