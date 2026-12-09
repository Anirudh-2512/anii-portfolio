"use client";

import { useSyncExternalStore } from "react";

const preferenceEvent = "apex-display-change";
type Preference = "recruiter" | "static";

function subscribe(callback: () => void) {
  window.addEventListener(preferenceEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(preferenceEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

function read(preference: Preference) {
  try {
    return window.localStorage.getItem(`apex-${preference}`) === "true";
  } catch {
    return document.documentElement.dataset[preference] === "true";
  }
}

export function setPreference(preference: Preference, enabled: boolean) {
  document.documentElement.dataset[preference] = String(enabled);
  try {
    window.localStorage.setItem(`apex-${preference}`, String(enabled));
  } catch {
    // The document-level value also works when storage is restricted.
  }
  window.dispatchEvent(new Event(preferenceEvent));
}

export function usePreference(preference: Preference) {
  return useSyncExternalStore(subscribe, () => read(preference), () => false);
}

function mediaPreference(query: string) {
  const subscribe = (callback: () => void) => {
    const media = window.matchMedia(query);
    if (typeof media.addEventListener !== "function") {
      media.addListener(callback);
      return () => media.removeListener(callback);
    }
    media.addEventListener("change", callback);
    return () => media.removeEventListener("change", callback);
  };
  const matches = () => window.matchMedia(query).matches;
  return [subscribe, matches] as const;
}

const motion = mediaPreference("(prefers-reduced-motion: reduce)");
const graphics = mediaPreference("(min-width: 768px) and (pointer: fine)");

export function useReducedMotionPreference() {
  return useSyncExternalStore(...motion, () => false);
}

export function useAutomaticGraphics() {
  return useSyncExternalStore(...graphics, () => false);
}
