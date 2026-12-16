import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/original-147c7076348f90636169.png?url";
import favicon from "../../assets/prepared-26cfde98267fb549b5db2e7f.png?url";
import "./site.css";
import "./navigation.css";
import "./footer.css";

const navigation = [
  ["start", "/index.html", "Start"],
  ["nails", "/nails.html", "Nails"],
  ["lashes", "/lashes.html", "Lashes"],
  ["nagelgalerie", "/nagelgalerie.html", "Nagelgalerie"],
  ["schulungen", "/schulungen.html", "Schulungen"],
  ["ueber-mich", "/ueber-mich.html", "Über mich"],
  ["kontakt", "/kontakt.html", "Kontakt"],
];

export function SiteLayout({ children, pageId }: { children: ReactNode; pageId: string }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.href = favicon;
    document.head.append(icon);
    document.documentElement.lang = "de";
    return () => icon.remove();
  }, []);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#hauptinhalt">
        Zum Hauptinhalt
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/index.html" aria-label="Manu’s Nail Art – Startseite">
            <img src={logo} width="214" height="62" alt="Manu’s Nail Art" />
          </Link>
          <button className="menu-toggle" ref={menuButton} aria-expanded={open} aria-controls="hauptnavigation" onClick={() => setOpen(!open)}>
            {open ? "Menü schließen" : "Menü"}
          </button>
          <nav id="hauptnavigation" className={open ? "main-navigation is-open" : "main-navigation"} aria-label="Hauptnavigation">
            {navigation.map(([id, path, label]) => (
              <Link key={id} to={path} aria-current={pageId === id ? "page" : undefined} onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div>
          <span>Manu’s Nail Art · Manuela Fellberg</span>
          <nav aria-label="Fußnavigation">
            <Link to="/kontakt.html">Kontakt</Link>
            <Link to="/impressum.html">Impressum</Link>
            <Link to="/datenschutz.html">Datenschutz</Link>
            <a href="https://www.facebook.com/Manusnailart" target="_blank" rel="noreferrer">
              Facebook
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
