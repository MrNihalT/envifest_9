import type { AnchorHTMLAttributes, MouseEvent } from "react";

/** In-module navigation for the /comic edition. The rest of the site has no client-side router. */
function navigate(to: string) {
  if (location.pathname + location.hash === to) return;
  history.pushState(null, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

/** A real link (works without JS, opens in a new tab) that switches /comic views in place. */
export function PageLink({ to, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };
  return <a {...props} href={to} onClick={follow} />;
}
