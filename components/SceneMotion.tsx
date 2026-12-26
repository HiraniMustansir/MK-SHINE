"use client";

import { useEffect } from "react";

/** The motion of the lower scenes, loaded after the first paint. Their HTML is complete without it. */
export function SceneMotion() {
  useEffect(() => {
    let gone = false;
    let stop = () => {};
    void import("@/lib/scene-motion").then(({ startScenes }) => {
      if (!gone) stop = startScenes();
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);
  return null;
}
