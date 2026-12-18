"use client";

import { useState } from "react";
import { ShareIcon } from "@/components/icons";

// "Share": the phone's share sheet when there is one, otherwise copy the link.
export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* closed by the visitor */
      }
      return;
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button type="button" onClick={share} className="flex items-center gap-2 text-[15px] font-semibold text-deep underline underline-offset-4">
      <ShareIcon className="h-5 w-5" />
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
