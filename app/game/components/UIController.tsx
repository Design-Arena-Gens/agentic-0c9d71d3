"use client";

import { useEffect } from "react";
import { useGameStore } from "../store";

export function UIController() {
  const addLog = useGameStore((state) => state.addLog);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) return;
      addLog("You refocus on the glade.");
    };

    const handleContext = (event: MouseEvent) => {
      event.preventDefault();
    };

    const previousCursor = document.body.style.cursor;
    document.body.style.cursor = "none";
    window.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("contextmenu", handleContext);

    return () => {
      document.body.style.cursor = previousCursor;
      window.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("contextmenu", handleContext);
    };
  }, [addLog]);

  return null;
}
