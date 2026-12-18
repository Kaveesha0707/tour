"use client";

import { useEffect, useRef } from "react";

// Shows the hero map. On phones and tablets the map is cropped to the island, like on the live site.
export default function HeroMap({ svg }: { svg: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current?.querySelector("svg");
    if (!el) return;
    const fit = () => {
      const mobile = window.innerWidth < 1025;
      el.setAttribute("viewBox", mobile ? "775 20 620 720" : "0 0 1440 760");
      el.setAttribute("preserveAspectRatio", mobile ? "xMidYMid meet" : "xMaxYMid slice");
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  // The SVG is our own static artwork (no user content), so inserting it as HTML is safe.
  return <div id="cegHero" ref={box} dangerouslySetInnerHTML={{ __html: svg }} />;
}
