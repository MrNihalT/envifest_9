import { useEffect, useState } from "react";

/** Views inside the /comic Arkham edition. App.tsx mounts this module for every /comic/* URL. */
export type ComicRoute = { view: "home" } | { view: "events" } | { view: "event"; slug: string };

export const COMIC_HOME = "/comic";
export const COMIC_EVENTS = "/comic/events";
export const eventPath = (slug: string) => `${COMIC_EVENTS}/${encodeURIComponent(slug)}`;
export const homeSection = (id: string) => `${COMIC_HOME}#${id}`;

function parse(pathname: string): ComicRoute {
  const detail = /^\/comic\/events\/([^/]+)\/?$/.exec(pathname);
  if (detail) {
    try { return { view: "event", slug: decodeURIComponent(detail[1]) }; } catch { return { view: "events" }; }
  }
  if (/^\/comic\/events\/?$/.test(pathname)) return { view: "events" };
  return { view: "home" };
}

/** Re-reads the URL on history changes (PageLink dispatches popstate after pushState). */
export function useComicRoute() {
  const read = () => ({ route: parse(location.pathname), key: location.pathname + location.hash });
  const [state, setState] = useState(read);
  useEffect(() => {
    const sync = () => setState(read());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  return state;
}
