"use client";
import { useEffect } from "react";

export default function BlockedAlert() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("blocked") === "1") {
      alert("Please logout before logging in or registering again.");
      params.delete("blocked");
      const url = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}${window.location.hash || ""}`;
      window.history.replaceState({}, "", url);
    }
  }, []);
  return null;
}
