import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { PageLink } from "./link";
import { siteConfig, socialLinks } from "./data/siteConfig";
import { COMIC_EVENTS, COMIC_HOME, homeSection, type ComicRoute } from "./routes";
import { JesterCard } from "./ui";

const sections = [
  { id: "asy-top", label: "Home" },
  { id: "asy-archive", label: "Archive" },
  { id: "events", label: "Events" },
  { id: "asy-sponsors", label: "Sponsors" },
  { id: "asy-personnel", label: "Personnel" },
  { id: "asy-contact", label: "Contact" },
];

function NavLink({ id, label, route, active, onPick }: { id: string; label: string; route: ComicRoute; active: boolean; onPick: () => void }) {
  const current = active ? { "aria-current": "true" as const } : {};
  if (id === "events") return <PageLink to={COMIC_EVENTS} onClick={onPick} {...(route.view !== "home" ? { "aria-current": "page" as const } : {})}>{label}</PageLink>;
  if (route.view === "home") return <a href={`#${id}`} onClick={onPick} {...current}>{label}</a>;
  return <PageLink to={id === "asy-top" ? COMIC_HOME : homeSection(id)} onClick={onPick}>{label}</PageLink>;
}

/** Sticky security-terminal navbar. Active section tracking runs only on the home view. */
export function AsylumNav({ route }: { route: ComicRoute }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("asy-top");

  useEffect(() => {
    if (route.view !== "home") return;
    const targets = sections.map(s => document.getElementById(s.id)).filter((n): n is HTMLElement => Boolean(n));
    // Track every observed section; with comic pages in between (evidence wall, finale) no link may be current.
    const inView = new Set<string>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id));
      setActive(targets.find(t => inView.has(t.id))?.id ?? "");
    }, { rootMargin: "-35% 0px -55% 0px", threshold: [0, .25, .5] });
    targets.forEach(t => observer.observe(t));
    return () => observer.disconnect();
  }, [route.view]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const cta = siteConfig.registrationUrl
    ? <a className="asy-btn asy-btn-red asy-nav-cta" href={siteConfig.registrationUrl}>Register</a>
    : <PageLink className="asy-btn asy-btn-red asy-nav-cta" to={COMIC_EVENTS}>Enter the asylum</PageLink>;

  return <header className="asy-nav">
    <div className="asy-nav-inner">
      <PageLink className="asy-wordmark" to={COMIC_HOME} aria-label={`Arkham, ${siteConfig.festivalName} comic edition home`}>
        <JesterCard size={26} />
        <span>ARKHAM<small>{siteConfig.festivalName}</small></span>
      </PageLink>
      <p className="asy-nav-status" aria-hidden="true"><span className="asy-led" /> Facility online <span className="asy-nav-restricted">Restricted</span></p>
      <button type="button" className="asy-icon-btn asy-nav-toggle" aria-expanded={open} aria-controls="asy-nav-links" onClick={() => setOpen(v => !v)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}<span className="asy-sr">{open ? "Close menu" : "Open menu"}</span>
      </button>
      <nav id="asy-nav-links" className={`asy-nav-links${open ? " is-open" : ""}`} aria-label="Arkham edition">
        <ul>
          {sections.map(s => <li key={s.id}>
            <NavLink {...s} route={route} active={route.view === "home" && active === s.id} onPick={() => setOpen(false)} />
          </li>)}
        </ul>
        {cta}
      </nav>
    </div>
  </header>;
}

export function AsylumFooter({ route }: { route: ComicRoute }) {
  const to = (id: string) => (route.view === "home" ? <a href={`#${id}`}>{sections.find(s => s.id === id)?.label}</a> : <PageLink to={homeSection(id)}>{sections.find(s => s.id === id)?.label}</PageLink>);
  return <footer className="asy-footer">
    <div className="asy-wrap">
      <div className="asy-suits" aria-hidden="true"><span /> ♠ ♥ ♣ ♦ <span /></div>
      <div className="asy-footer-grid">
        <div>
          <p className="asy-wordmark asy-wordmark-static"><JesterCard size={30} /><span>ARKHAM<small>{siteConfig.festivalName}</small></span></p>
          <p className="asy-footer-about">{siteConfig.festivalName}, the technology festival of the {siteConfig.departmentName}, {siteConfig.collegeName}, {siteConfig.campus}, presented as a dark comic-book asylum.</p>
        </div>
        <nav aria-label="Footer">
          <p className="asy-code">Quick access</p>
          <ul>
            <li>{to("asy-archive")}</li>
            <li><PageLink to={COMIC_EVENTS}>All events</PageLink></li>
            <li>{to("asy-sponsors")}</li>
            <li>{to("asy-contact")}</li>
            <li><a href="/">Main ENVI 9 site</a></li>
          </ul>
        </nav>
        <div>
          <p className="asy-code">Facility address</p>
          <address>{siteConfig.departmentName}<br />{siteConfig.collegeName}<br />{siteConfig.campus}, {siteConfig.city}, {siteConfig.state}</address>
          {socialLinks.length > 0 && <ul className="asy-social">
            {socialLinks.map(link => <li key={link.href}><a href={link.href} rel="noopener noreferrer" target="_blank">{link.label}</a></li>)}
          </ul>}
        </div>
      </div>
      <p className="asy-footer-line asy-display">The asylum never sleeps.</p>
      <p className="asy-footer-meta"><span>© {new Date().getFullYear()} {siteConfig.departmentName}, {siteConfig.collegeName}</span><span className="asy-code">Facility status: active // end of transmission</span></p>
      <p className="asy-footer-note">Design study. Values marked “pending” await organizer confirmation. All artwork on this page is original SVG and CSS.</p>
    </div>
  </footer>;
}
