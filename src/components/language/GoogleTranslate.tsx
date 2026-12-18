"use client";

import Script from "next/script";
import { useEffect, useSyncExternalStore } from "react";
import { readLanguage } from "@/lib/language";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: { translate?: { TranslateElement: new (opts: Record<string, unknown>, id: string) => unknown } };
  }
}

const noop = () => () => {};

/**
 * Google Translate's translation wraps text in <font> tags, which can make React crash when it
 * later updates that text. Make removeChild/insertBefore forgiving (the usual fix), only while a
 * translation is active.
 */
function patchDomForTranslate() {
  const proto = Node.prototype as Node & { __cegPatched?: boolean };
  if (proto.__cegPatched) return;
  proto.__cegPatched = true;
  const remove = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      child.parentNode?.removeChild(child);
      return child;
    }
    return remove.call(this, child) as T;
  };
  const insert = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return insert.call(this, node, null) as T;
    return insert.call(this, node, ref) as T;
  };
}

/** Loads Google Translate only when the visitor picked a language other than English. */
export default function GoogleTranslate() {
  const lang = useSyncExternalStore(noop, readLanguage, () => "en");
  const on = lang !== "en";

  useEffect(() => {
    if (!on) return;
    patchDomForTranslate();
    document.documentElement.lang = lang;
  }, [on, lang]);

  if (!on) return null;
  // Must exist before element.js runs, which calls it when Google Translate is ready.
  window.googleTranslateElementInit ??= () => {
    if (window.google?.translate) new window.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
  };
  return (
    <>
      <div id="google_translate_element" hidden />
      <Script src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" strategy="afterInteractive" />
    </>
  );
}
