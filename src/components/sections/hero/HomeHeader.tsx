"use client";

import { whatsappLink } from "@/lib/whatsapp";
import { useEffect, useRef, useState } from "react";
import MobileMenu, { MenuIcon } from "./MobileMenu";
import BrandSymbol from "./BrandSymbol";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/site";
import ThemeToggle from "@/components/ThemeToggle";
import { mobileFeedback } from "../mobileFeedback";
import "../mobileFeedback.css";
import styles from "./hero.module.css";

const links = [
  ["#servicos", "Serviços"],
  ["#portfolio", "Projetos"],
  ["#sobre", "Sobre"],
];

function Signature() {
  const [name, suffix] = siteConfig.name.split(" ");
  return (
    <>
      <BrandSymbol />
      <span>
        {name}
        <br />
        {suffix}
      </span>
    </>
  );
}

export default function HomeHeader() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(mobileFeedback, []);
  useEffect(() => {
    const element = header.current!;
    const scene = document.getElementById("inicio");
    const scroll = () =>
      element.toggleAttribute("data-scrolled", window.scrollY > 16);
    scroll();
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-past", !entry.isIntersecting);
    });
    if (scene) observer.observe(scene);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <header
      ref={header}
      className={styles.header}
      data-open={open}
      data-home-header
    >
      <nav aria-label="Principal">
        <a
          className={styles.brand}
          href="#inicio"
          aria-label="Koinonia Dev — Início"
        >
          <Signature />
        </a>
        <button
          className={styles.menu}
          ref={button}
          type="button"
          aria-expanded={open}
          aria-label="Abrir menu"
          aria-haspopup="dialog"
          aria-controls="home-menu"
          onClick={() => setOpen(true)}
        >
          <MenuIcon />
        </button>
        <div id="links" className={styles.links}>
          {links.map(([href, label]) => (
            <a href={href} key={href}>
              {label}
            </a>
          ))}
          <a
            className={styles.contact}
            {...whatsappLink("navbar")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fale conosco <ArrowUpRight aria-hidden />
          </a>
          <div className={styles.theme}>{!open && <ThemeToggle />}</div>
        </div>
      </nav>
      <MobileMenu open={open} trigger={button} setOpen={setOpen}>
        <Signature />
      </MobileMenu>
    </header>
  );
}
