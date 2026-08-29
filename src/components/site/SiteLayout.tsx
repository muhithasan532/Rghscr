import { Link, useLocation } from "@tanstack/react-router";
import {
  Menu,
  Moon,
  Sun,
  X,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Globe,
  ChevronDown,
} from "lucide-react";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { SCHOOL, useCms, schoolName, localizeDigits } from "@/lib/cms";
import { useLanguage, type Lang } from "@/lib/i18n";

const NAV_ITEMS = [
  { key: "nav.academics" as const, to: "/academics" as const },
  { key: "nav.notice" as const, to: "/notice" as const },
  { key: "nav.results" as const, to: "/results" as const },
  { key: "nav.students" as const, to: "/students" as const },
];

const HOME_ITEM = { key: "nav.home" as const, to: "/" as const };

const ABOUT_LINKS = [
  { key: "nav.about" as const, to: "/about" as const, tab: undefined },
  { key: "nav.teachers" as const, to: "/about" as const, tab: "teachers" },
  { key: "nav.governingBody" as const, to: "/about" as const, tab: "governing" },
];

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("rgghs-theme");
    const isDark = saved === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("rgghs-theme", next ? "dark" : "light");
  };

  return (
    <button
      onClick={toggle}
      aria-label="থিম পরিবর্তন"
      className="grid size-10 place-items-center rounded-full border border-border bg-card/70 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  const toggle = () => setLang(lang === "bn" ? "en" : "bn");

  return (
    <button
      onClick={toggle}
      aria-label="Switch language"
      className="grid size-10 place-items-center rounded-full border border-border bg-card/70 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <span className="text-xs font-bold">{lang === "bn" ? "EN" : "বাং"}</span>
    </button>
  );
}

function AboutDropdown() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const base: string = pathname.startsWith("/about")
    ? "bg-primary text-primary-foreground hover:bg-primary"
    : "";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`relative inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-all hover:bg-secondary hover:text-foreground ${base}`}
        aria-haspopup="true"
        aria-expanded={open}
      >
        {t("nav.about")}
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="animate-fade-up absolute left-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-elegant">
          {ABOUT_LINKS.map((item) =>
            item.tab ? (
              <Link
                key={`${item.key}-${item.tab}`}
                to={item.to}
                search={{ tab: item.tab }}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
              >
                {t(item.key)}
              </Link>
            ) : (
              <Link
                key={`${item.key}-main`}
                to={item.to}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
              >
                {t(item.key)}
              </Link>
            ),
          )}
        </div>
      )}
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { data } = useCms();
  const { t, lang } = useLanguage();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!data.siteLogo) return;
    const existing = document.querySelector("link[rel='icon']") as HTMLLinkElement | null;
    if (existing) {
      existing.href = data.siteLogo;
    } else {
      const link = document.createElement("link");
      link.rel = "icon";
      link.href = data.siteLogo;
      document.head.appendChild(link);
    }
  }, [data.siteLogo]);

  const logoSrc = data.siteLogo || undefined;

  return (
    <header className="sticky top-0 z-50 transition-all duration-300">
      <div
        className={`border-b transition-all duration-300 ${
          scrolled
            ? "border-border/60 bg-background/70 shadow-lg backdrop-blur-xl saturate-150"
            : "glass"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={schoolName(lang, data)}
                className="size-11 rounded-xl object-contain shadow-elegant"
              />
            ) : (
              <span className="gradient-royal grid size-11 place-items-center rounded-xl text-primary-foreground shadow-elegant">
                <GraduationCap className="size-6" />
              </span>
            )}
            <span className="leading-tight">
              <span className="block font-display text-base font-bold sm:text-lg">
                {schoolName(lang, data)}
              </span>
              <span className="block text-[11px] text-muted-foreground">{data.address}</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            <Link
              to={HOME_ITEM.to}
              className="relative rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-all hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}
              activeOptions={{ exact: true }}
            >
              {t(HOME_ITEM.key)}
            </Link>
            <AboutDropdown />
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-all hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}
                activeOptions={{ exact: false }}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
            <button
              onClick={() => setOpen((v) => !v)}
              aria-label="মেনু"
              className="grid size-10 place-items-center rounded-full border border-border bg-card/70 lg:hidden"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="animate-fade-up border-t bg-card/95 px-4 py-3 lg:hidden">
            <Link
              to={HOME_ITEM.to}
              className="block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
              activeProps={{ className: "bg-primary text-primary-foreground" }}
              activeOptions={{ exact: true }}
            >
              {t(HOME_ITEM.key)}
            </Link>
            {ABOUT_LINKS.map((item) =>
              item.tab ? (
                <Link
                  key={`mobile-${item.key}-${item.tab}`}
                  to={item.to}
                  search={{ tab: item.tab }}
                  className="block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  {t(item.key)}
                </Link>
              ) : (
                <Link
                  key={`mobile-${item.key}-main`}
                  to={item.to}
                  className="block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  {t(item.key)}
                </Link>
              ),
            )}
            {NAV_ITEMS.map((item) => (
              <Link
                key={`mobile-${item.to}`}
                to={item.to}
                className="block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
                activeProps={{ className: "bg-primary text-primary-foreground" }}
                activeOptions={{ exact: false }}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}

function SocialIcon({ platform, url }: { platform: string; url: string }) {
  const icons: Record<string, React.ReactNode> = {
    facebook: (
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
    youtube: (
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
    messenger: (
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
        <path d="M12 0C5.373 0 0 4.974 0 11.111c0 3.498 1.744 6.614 4.469 8.654V24l4.088-2.242c1.092.3 2.246.464 3.443.464 6.627 0 12-4.975 12-11.111C24 4.974 18.627 0 12 0zm1.191 14.963l-3.055-3.26-5.963 3.26L10.732 8.4l3.131 3.259L19.752 8.4l-6.561 6.563z" />
      </svg>
    ),
    whatsapp: (
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    ),
  };

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="grid size-9 place-items-center rounded-full bg-primary/10 text-primary transition-all hover:bg-primary hover:text-primary-foreground"
      aria-label={platform}
    >
      {icons[platform] ?? <Globe className="size-4" />}
    </a>
  );
}

function Footer() {
  const { data } = useCms();
  const { t, lang } = useLanguage();
  const contact = data.footerContact;
  const social = data.socialLinks;

  return (
    <footer className="mt-20 border-t bg-card/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <h3 className="text-lg font-bold">{schoolName(lang, data)}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("footer.established")}: {localizeDigits(data.stats[0]?.value ?? "", lang)}, EIIN:{" "}
            {localizeDigits(data.eiin, lang)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{contact.location}</p>
          <div className="mt-4 flex items-center gap-2">
            <SocialIcon platform="facebook" url={social.facebook} />
            <SocialIcon platform="youtube" url={social.youtube} />
            <SocialIcon platform="messenger" url={social.messenger} />
            <SocialIcon platform="whatsapp" url={social.whatsapp} />
          </div>
        </div>
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            {t("footer.quickLinks")}
          </h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to={HOME_ITEM.to} className="transition-colors hover:text-primary">
                {t(HOME_ITEM.key)}
              </Link>
            </li>
            <li>
              <Link to={ABOUT_LINKS[0]!.to} className="transition-colors hover:text-primary">
                {t(ABOUT_LINKS[0]!.key)}
              </Link>
            </li>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-primary">
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            {t("footer.contact")}
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-2 transition-colors hover:text-primary"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                {contact.location}
              </a>
            </li>
            <li>
              <a
                href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`}
                className="flex gap-2 transition-colors hover:text-primary"
              >
                <Phone className="size-4 shrink-0 text-accent" />
                {contact.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contact.email}`}
                className="flex gap-2 transition-colors hover:text-primary"
              >
                <Mail className="size-4 shrink-0 text-accent" />
                {contact.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground">
          <span>
            © {lang === "en" ? "2026" : "২০২৬"} {schoolName(lang, data)}। {t("footer.copyright")}
          </span>
          <Link
            to="/admin-login"
            className="opacity-35 transition-opacity hover:opacity-100 hover:text-primary"
          >
            {t("nav.admin")}
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      {/* Keyed by pathname so each page subtly fades/slides in on navigation.
          It settles to the identical final layout, so it never shifts content
          or hides anything permanently. */}
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex-1"
      >
        {children}
      </motion.main>
      <Footer />
    </div>
  );
}

export function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="gradient-royal relative overflow-hidden text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <h1 className="animate-fade-up text-3xl font-bold sm:text-5xl">{title}</h1>
        {subtitle && (
          <p className="animate-fade-up mt-4 max-w-2xl text-sm opacity-90 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
