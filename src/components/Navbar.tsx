import { useState } from "react";
import { NavLink } from "react-router-dom";
import Icon from "./Icon";
import { useSettings } from "../context/settingsContext";
import { useApi } from "../hooks/useApi";
import type { ApiList, Page } from "../types/cms";

// These pages already have their own menu links.
const BUILT_IN = ["home", "about", "donate"];

function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { settings } = useSettings();

  // Published pages created in the CMS (e.g. "Our Story") appear in the menu automatically.
  const { data: pages } = useApi<ApiList<Page>>("/pages");
  const extraPages = (pages?.data ?? []).filter((p) => !BUILT_IN.includes(p.slug));

  // "Haribon Foundation" -> "Haribon" + highlighted "Foundation" (same look as before)
  const [firstWord, ...rest] = (settings.org_name ?? "").split(" ");

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="logo" onClick={close}>
          <Icon name="logo" size={22} badge="white" />
          <span className="logo-text">{firstWord} {rest.length > 0 && <span>{rest.join(" ")}</span>}</span>
        </NavLink>

        <button
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <Icon name={open ? "close" : "menu"} size={24} white />
        </button>

        <ul className={`nav-links ${open ? "show" : ""}`}>
          <li><NavLink to="/" end onClick={close}>Home</NavLink></li>
          <li><NavLink to="/announcements" onClick={close}>Updates</NavLink></li>
          <li><NavLink to="/about" onClick={close}>About Us</NavLink></li>
          {extraPages.map((p) => (
            <li key={p.id}><NavLink to={`/pages/${p.slug}`} onClick={close}>{p.title}</NavLink></li>
          ))}
        </ul>
      </div>
    </header>
  );
}

export default Navbar;