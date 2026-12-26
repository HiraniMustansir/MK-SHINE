"use client";

import { useEffect, useState } from "react";
import { site, telHref } from "@/content/site";
import { enquiryHref } from "@/lib/whatsapp";

/** Phones only: one tap to the owner, between the first scene and the contact scene. */
export function EnquireBar() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const blocked = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) blocked.add(e.target);
        else blocked.delete(e.target);
      }
      setShown(blocked.size === 0);
    });
    for (const s of document.querySelectorAll("#top, #drop, footer")) observer.observe(s);
    return () => observer.disconnect();
  }, []);

  if (!shown) return null;
  return (
    <div
      className="menu-sheet fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex gap-2 rounded-full p-1.5 md:hidden"
    >
      <a href={enquiryHref()} target="_blank" rel="noopener" className="btn btn-accent flex-1">
        Enquire
      </a>
      {site.whatsappEnabled && (
        <a href={telHref} className="btn btn-second">
          Call
        </a>
      )}
    </div>
  );
}
