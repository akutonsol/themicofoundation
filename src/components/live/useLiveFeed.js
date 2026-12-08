"use client";
import { useEffect, useState } from "react";

const POLL_MS = 30000;

// Polls /api/live-feed (CDN-cached for 15s) while the tab is visible.
export function useLiveFeed(projectId, { enabled = true, slug } = {}) {
  const [feed, setFeed] = useState(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    let timer;
    const url = "/api/live-feed" + (projectId ? `?project=${encodeURIComponent(projectId)}` : slug ? `?slug=${encodeURIComponent(slug)}` : "");
    const load = async () => {
      if (document.visibilityState === "visible") {
        try {
          const r = await fetch(url, { cache: "no-store" });
          if (r.ok && alive) setFeed(await r.json());
        } catch (_) { /* offline — try again next tick */ }
      }
      if (alive) timer = setTimeout(load, POLL_MS);
    };
    const onVisible = () => { if (document.visibilityState === "visible") { clearTimeout(timer); load(); } };
    load();
    document.addEventListener("visibilitychange", onVisible);
    return () => { alive = false; clearTimeout(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [projectId, slug, enabled]);
  return feed;
}

export function timeAgo(iso, now = Date.now()) {
  const s = Math.max(0, (now - Date.parse(iso)) / 1000);
  if (s < 90) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

// { who, what, icon } — never includes a dollar amount.
export function describe(item, now = Date.now()) {
  const recent = now - Date.parse(item.at) < 3600 * 1000;
  const who = item.name + (item.city ? ` from ${item.city}` : "");
  let what;
  if (item.bricks > 0) what = `gave ${item.bricks} brick${item.bricks === 1 ? "" : "s"}${item.project ? ` to ${item.project}` : ""}`;
  else if (item.monthly) what = `became a monthly donor${item.project ? ` for ${item.project}` : ""}`;
  else if (item.project) what = `donated to ${item.project}`;
  else what = "made a donation";
  return { who, what: (recent ? "just " : "") + what, icon: item.bricks > 0 ? "🧱" : "💛" };
}
