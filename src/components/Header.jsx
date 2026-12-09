import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Mark, Icon } from "./UI";
import updatePageHead from "../lib/page-head";

const nav = [
  ["/", "Home"],
  ["/explore", "Explore"],
  ["/leaderboard", "Leaderboard"],
  ["/parts", "Parts"],
  ["/shops", "Shops"],
  ["/about", "About"],
];
export default function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const { pathname } = useLocation();
  const previous = useRef(pathname);
  useEffect(() => {
    setOpen(false);
    if (previous.current !== pathname) {
      previous.current = pathname;
      window.scrollTo(0, 0);
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
    updatePageHead(pathname);
  }, [pathname]);
  return (
    <header
      className="header"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <div className="wrapper topbar">
        <Link
          to="/"
          className="brand-link"
          aria-label="BMDub Network home"
          onClick={() => setOpen(false)}
        >
          <Mark />
        </Link>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-controls="main-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
        <nav
          id="main-nav"
          aria-label="Primary"
          className={open ? "links is-open" : "links"}
        >
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to} end onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/submit"
            className="nav-submit"
            onClick={() => setOpen(false)}
          >
            <Icon name="plus" size={16} /> Submit build
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
