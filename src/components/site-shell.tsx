/* eslint-disable @next/next/no-html-link-for-pages -- The guest album is a standalone HTML document and needs full-page navigation. */
"use client";

/* eslint-disable @next/next/no-img-element */
/* The deployed Vinext image optimizer does not serve this original brand asset
   reliably, so the logo intentionally uses a direct browser request. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { displayCurrencies, useCurrency } from "@/components/currency-context";
import { NaviChat } from "@/components/navi-chat";
import { MarketingTracker } from "@/components/marketing-tracker";
import { EnquiryBar } from "@/components/enquiry-bar";
import { FestiveEffectsToggle, FestiveFall, FestiveLights, FestiveProvider, useFestive } from "@/components/festive-season";
import { liveApi, type PublicSiteConfig } from "@/lib/live-api";
import { nav } from "@/lib/site-data";
import access from "@/components/partner-access.module.css";

const DEFAULT_CONFIG: PublicSiteConfig = {
  announcement_text: "Plan hotels, transfers and tours in one place.",
  whatsapp_number: "94774206166",
  tagline: "Your Sri Lanka journey, professionally handled.",
  phone: "+94 77 420 6166",
  email: "info@navigeto.com",
  office_address: "Colombo, Sri Lanka",
};

function whatsappHref(number?: string) {
  return `https://wa.me/${String(number || DEFAULT_CONFIG.whatsapp_number).replace(/\D/g, "")}`;
}

export function Header({ config = DEFAULT_CONFIG }: { config?: PublicSiteConfig }) {
  const [open, setOpen] = useState(false);
  const { currency, setCurrency, updatedAt } = useCurrency();
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const primaryNav = nav.filter(([, href]) => ["/flights", "/hotels", "/tours", "/group-tours", "/visas", "/transfers", "/custom-trip"].includes(href));
  const festive = useFestive();
  const announcement = config.announcement_text || DEFAULT_CONFIG.announcement_text;
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); menuRef.current?.focus(); }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return <>
    <div className={festive ? "announcement festive-strip" : "announcement"}><div className="announcement-track"><span>{festive ? <><b className="festive-greeting">{festive.greeting}</b><i className="festive-greeting-rest">{announcement}</i></> : announcement}</span><span aria-hidden="true">SRI LANKA · BEAUTIFULLY CONNECTED · WORLDWIDE</span><span aria-hidden="true">{config.announcement_text || DEFAULT_CONFIG.announcement_text}</span><span aria-hidden="true">SRI LANKA · BEAUTIFULLY CONNECTED · WORLDWIDE</span></div></div>
    <header ref={headerRef} className="site-header brand-signature">
      <div className={access.bar}>
        <nav className={`shell ${access.barInner}`} aria-label="Partner account">
          <Link className={access.label} href="/partners">Partner portal <span>· Agents, hotels &amp; drivers</span></Link>
          <div className={access.actions}>
            <a href="https://admin.navigeto.com/partner/login">Sign in <span aria-hidden="true">↗</span></a>
            <Link className={access.register} href="/partners">Register <span aria-hidden="true">→</span></Link>
          </div>
        </nav>
      </div>
      <div className="shell header-inner">
        <Link href="/" aria-label="Navigeto Travels home"><img src="/media/navigeto-logo.webp" width={2000} height={655} fetchPriority="high" decoding="async" alt="Navigeto Travels" className="brand-logo"/></Link>
        <nav className="desktop-nav" aria-label="Main navigation">{primaryNav.map(([label, href]) => <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>{label}</Link>)}</nav>
        <div className="header-actions">
          <label className="currency-control" title={updatedAt ? `Display rates updated ${updatedAt}` : "Loading current exchange rates"}>
            <span>Currency</span>
            <select aria-label="Display currency" value={currency} onChange={(event) => setCurrency(event.target.value)}>
              {displayCurrencies.map((code) => <option key={code}>{code}</option>)}
            </select>
          </label>
          <a className="button button-primary desktop-only" href={whatsappHref(config.whatsapp_number)} target="_blank" rel="noreferrer">● WhatsApp</a>
          <button ref={menuRef} type="button" aria-controls="site-navigation" className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close navigation" : "Open navigation"}><span/><span/><span/></button>
        </div>
      </div>
      {open && <nav id="site-navigation" className="mobile-nav" aria-label="All navigation" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== menuRef.current) setOpen(false); }}>{nav.map(([label, href]) => <Link onClick={() => setOpen(false)} key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>{label}<span aria-hidden="true">→</span></Link>)}</nav>}
    </header>
    <FestiveLights/>
  </>;
}

export function Footer({ config = DEFAULT_CONFIG }: { config?: PublicSiteConfig }) {
  return <footer className="footer brand-signature"><div className="footer-sun" aria-hidden="true"/><div className="shell footer-intro"><p className="eyebrow">Where will you go next?</p><h2>The world is waiting.<br/><em>Let&apos;s make it yours.</em></h2><Link className="button button-gold" href="/custom-trip">Begin a private journey ↗</Link></div><div className="shell footer-grid">
    <div className="footer-brand"><img src="/media/navigeto-logo.webp" width={2000} height={655} loading="lazy" decoding="async" alt="Navigeto Travels"/><p>{config.tagline || DEFAULT_CONFIG.tagline}</p><a href={whatsappHref(config.whatsapp_number)}>Chat on WhatsApp →</a></div>
    <div><h4>Book with us</h4><Link href="/hotels">Hotels</Link><Link href="/transfers">Private Transfers</Link><a href="https://admin.navigeto.com/book-vehicle">Book a vehicle online</a><Link href="/tours">All Tours</Link><Link href="/sri-lanka">Sri Lanka destinations</Link><Link href="/itineraries">Sri Lanka itineraries</Link><Link href="/custom-trip">Custom Trip</Link><Link href="/pay">Pay Online</Link></div>
    <div><h4>Company</h4><Link href="/about">About Navigeto</Link><a href="/guest-album">Guest album</a><Link href="/reviews">Reviews</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div>
    <div><h4>Partners &amp; Navigeto One</h4><Link href="/partners">Register as a partner</Link><a href="https://admin.navigeto.com/partner/login">Partner sign in</a><Link href="/one">Navigeto One for agencies</Link></div>
    <div><h4>Contact</h4><a href={`tel:${String(config.phone || DEFAULT_CONFIG.phone).replace(/[^+\d]/g, "")}`}>{config.phone || DEFAULT_CONFIG.phone}</a><a href={`mailto:${config.email || DEFAULT_CONFIG.email}`}>{config.email || DEFAULT_CONFIG.email}</a><span>{config.office_address || DEFAULT_CONFIG.office_address}</span></div>
  </div><div className="shell footer-bottom"><span>© 2026 Navigeto Travels (Pvt) Ltd.</span><FestiveEffectsToggle/><span>Live services powered by Navigeto One Enterprise.</span></div></footer>;
}

export function SiteShell({children, hideNavi = false, initialDate}:{children:React.ReactNode;hideNavi?:boolean;initialDate?:Date}) {
  const [config, setConfig] = useState<PublicSiteConfig>(DEFAULT_CONFIG);
  useEffect(() => {
    let active = true;
    liveApi.siteConfig().then((value) => { if (active) setConfig({ ...DEFAULT_CONFIG, ...value }); }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  return <FestiveProvider initialDate={initialDate}><div className="editorial-site"><a className="skip-link" href="#main-content">Skip to content</a><MarketingTracker config={config}/><FestiveFall/><Header config={config}/><main id="main-content" tabIndex={-1}>{children}</main><Footer config={config}/><EnquiryBar whatsappNumber={String(config.whatsapp_number || DEFAULT_CONFIG.whatsapp_number)}/>{!hideNavi && config.assistant_enabled !== false && <NaviChat/>}</div></FestiveProvider>;
}
