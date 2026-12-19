"use client";
import { useMemo, useSyncExternalStore } from "react";
import {
  FAVORITES_KEY,
  parseFavorites,
  toggleFavoriteList,
} from "./favorites-storage";
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());
function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === FAVORITES_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
function read() {
  try {
    return localStorage.getItem(FAVORITES_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}
export function useFavorites() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const items = useMemo(() => parseFavorites(raw), [raw]);
  return { items, ready: raw !== null };
}
export function toggleFavorite(product) {
  const next = toggleFavoriteList(parseFavorites(read()), product);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  emit();
}
