"use client";

import { useSyncExternalStore } from "react";
import { resume } from "@/content/resume";

/*
 * Keeps the email address away from scrapers.
 *
 * The address is never in the HTML, the RSC payload or the JS bundle as plain text:
 * resume.json only holds it reversed and base64-encoded (see scripts/sync-resume.py).
 * It is decoded in the browser, and only after the first sign of a person on the page
 * (pointer, touch, wheel or key), which crawlers that run JS rarely produce. Clicking an
 * email link or copy button before that decodes it on the spot, so nobody waits.
 */

let email: string | null = null;
const listeners = new Set<() => void>();

const HUMAN_EVENTS = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"] as const;
let armed = false;

/** Decode the address now (call from a click handler) and tell every subscriber. */
export function revealEmail(): string {
  if (email === null) {
    email = atob(resume.contact.emailCode).split("").reverse().join("");
    disarm();
    listeners.forEach((l) => l());
  }
  return email;
}

const onHuman = () => revealEmail();

function arm() {
  if (armed) return;
  armed = true;
  for (const e of HUMAN_EVENTS) window.addEventListener(e, onHuman, { passive: true, capture: true });
}

function disarm() {
  if (!armed) return;
  armed = false;
  for (const e of HUMAN_EVENTS) window.removeEventListener(e, onHuman, { capture: true });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (email === null) arm();
  return () => {
    listeners.delete(cb);
  };
}

/** The email address once revealed, otherwise null (always null on the server). */
export function useEmail(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => email,
    () => null,
  );
}

/** Click handler for a mailto link whose href may still be a placeholder. */
export function openMail(e: { preventDefault: () => void }) {
  if (email !== null) return; // the href is already the real mailto: link
  e.preventDefault();
  window.location.href = `mailto:${revealEmail()}`;
}
