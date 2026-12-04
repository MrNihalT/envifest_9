import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { href: "#hall", label: "Experience" },
  { href: "#event-files", label: "Events" },
  { href: "#schedule", label: "Schedule" },
  { href: "#location", label: "Visit" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return <header className="site-header">
    <div className="site-header-inner">
      <a className="site-header-brand" href="#top" aria-label="ENVI 9 home">ENVI<span>9</span><small>THE WILD CARD EDITION</small></a>
      <nav className="site-header-nav" aria-label="Main navigation">
        {links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
      </nav>
      <div className="site-header-actions">
        <a className="site-header-register" href="#event-files" aria-label="Quick register: browse all seven event files" onClick={() => setOpen(false)}>Quick register</a>
        <button ref={menuButton} className="site-header-menu-button" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-site-menu" onClick={() => setOpen(value => !value)}>
          {open ? <X aria-hidden="true" size={22}/> : <Menu aria-hidden="true" size={22}/>}
        </button>
      </div>
    </div>
    <nav id="mobile-site-menu" className="site-header-mobile-menu" aria-label="Mobile navigation" hidden={!open}>
      {links.map(link => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}
    </nav>
  </header>;
}
