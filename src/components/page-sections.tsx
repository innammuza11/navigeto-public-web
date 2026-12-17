"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { TransferShowcase, type TransferInterest } from "./transfer-showcase";
import { DestinationCover } from "./destination-cover";
import { SketchArt } from "./sketch-art";
import { FestiveBand, useFestive } from "./festive-season";
import { HolidaySketchCollections } from "./holiday-sketch-collections";
import { BookingSearch } from "./booking-search";
import { AvailableHotels } from "./available-hotels";
import { HomeMarketplace } from "./home-marketplace";
import { ModuleSearch, type SearchType } from "./module-search";
import { ReviewShowcase } from "./review-showcase";
import { GuestAlbumTeaser } from "./guest-album-teaser";
import { AboutMeSection } from "./about-me";
import { liveApi, type PublicSiteConfig } from "@/lib/live-api";
import { BotTrapField } from "@/components/bot-trap-field";
import { EnquiryRecoveryActions } from "@/components/enquiry-recovery-actions";
import { enquiryOrigin, enquirySourcePage } from "@/lib/seo-schema";
import { FestiveHero } from "./festive-hero";

type Data={
 eyebrow:string; title:string; copy:string; action:string;
 stats:readonly (readonly [string,string])[];
 cards:readonly (readonly [string,string])[];
};
export function ProductPage({data,kind}:{data:Data;kind:string}) {
  const [transferInterest, setTransferInterest] = useState<TransferInterest | null>(null);
  const searchType = ({ flights:"flight", hotels:"hotel", visas:"visa", transfers:"transfer" } as Record<string,SearchType>)[kind];
  const primaryHref=kind==="flight"?"/flights/search":kind==="hotel"?"/hotels/search":kind==="tour"?"/tours/sri-lanka":kind==="visa"?"/visas/apply":kind==="transfer"?"/transfers/search":"#enquire";
  return <>
    {searchType?<ModuleSearch type={searchType}/>:<section className="inner-hero"><div className="shell inner-grid"><div><p className="eyebrow">{data.eyebrow}</p><h1>{data.title}</h1><p className="lede">{data.copy}</p><div className="hero-actions"><Link href={primaryHref} className="button button-gold">{data.action}</Link><a href="https://wa.me/94774206166" className="button button-soft">Talk to a specialist</a></div></div><div className="editorial-intro-art">{kind==="holidays"||kind==="corporate"?<DestinationCover identity={`intro-${kind}`} country="Worldwide" title={data.title}/>:<SketchArt variant="island"/>}</div></div></section>}
    {kind === "transfers" && <TransferShowcase onSelect={setTransferInterest}/>}
    <section className="stats shell">{data.stats.map(([label,value])=><div key={label}><strong>{value}</strong><span>{label}</span></div>)}</section>
    {kind === "about" && <AboutMeSection/>}
    {kind === "holidays" && <HolidaySketchCollections/>}
    {kind==="hotels" && <AvailableHotels title="Published stays, priced clearly from the start." limit={8}/>}
    <section className="section shell"><div className="section-title"><p className="eyebrow">Designed around real travel</p><h2>Everything important, clearly handled.</h2></div><div className="card-grid">{data.cards.map(([title,copy],i)=><article className="rich-card" key={title}><span>0{i+1}</span><h3>{title}</h3><p>{copy}</p><a href="#enquire">Learn more →</a></article>)}</div></section>
    <section className="section pale"><div className="shell split"><div><p className="eyebrow">Why Navigeto Travels</p><h2>Modern tools behind the scenes. Real people when it matters.</h2><p>Navigeto One keeps rates, enquiries and operational handovers organised. Your experience stays simple, transparent and personal.</p></div><div className="check-list">{["Approved public selling information only","Clear inclusions and next steps","Sri Lanka-based support","No supplier costs or internal data exposed"].map(x=><div key={x}><span>✓</span>{x}</div>)}</div></div></section>
    <section className="section shell" id="enquire"><div className="enquiry-card"><div><p className="eyebrow">Start planning</p><h2>Tell us what you need.</h2><p>Share a few details and our team will turn them into a useful next step.</p></div><ConnectedEnquiryForm kind={kind} transferInterest={transferInterest}/></div></section>
    <section className="cta"><div className="shell"><div><p className="eyebrow">A better way to plan</p><h2>Ready to go further?</h2></div><Link className="button button-gold" href="/custom-trip">Build my private trip</Link></div></section>
  </>;
}

export function ConnectedEnquiryForm({ kind, transferInterest, subject, sourcePage: fixedSourcePage }: { kind: string; transferInterest?: TransferInterest | null; subject?: string; sourcePage?: string }) {
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (transferInterest) nameRef.current?.focus({ preventScroll: true });
  }, [transferInterest]);
  const packageSelection = transferInterest?.transport_package;
  const transferNotes = packageSelection ? [`Vehicle requested: ${packageSelection.vehicle}`, `Service: ${packageSelection.mode === "round" ? "Round-tour planning estimate" : "100 km day service"} · ${packageSelection.days} day(s)`, `Planning mileage: ${packageSelection.indicativeKm} km`, `Estimate: LKR ${packageSelection.sellingLkr.toFixed(2)} / USD ${packageSelection.sellingUsd.toFixed(2)} (310 LKR/USD)`, "Includes driver batta and accommodation. Final itinerary mileage and availability must be checked before quotation and booking.", "Travel dates: ", "Passengers and luggage: ", "Day-by-day route / pickup / drop-off: "].join("\n") : transferInterest ? [transferInterest.origin && `From: ${transferInterest.origin}`, transferInterest.destination && `To: ${transferInterest.destination}`, `Vehicle requested: ${transferInterest.vehicle}`, transferInterest.indicative_amount && `Indicative price: LKR ${transferInterest.indicative_amount.toLocaleString("en-US")} per vehicle, one way; subject to confirmation.`, "Travel date and pickup time: ", "Passengers and luggage: "].filter(Boolean).join("\n") : "";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true); setError("");
    const target = event.currentTarget;
    const form = new FormData(target);
    // Set by the site-wide enquiry bar so the team can see which page produced the lead.
    const fromBar = enquirySourcePage(window.location.search);
    const sourcePage = fixedSourcePage || fromBar || window.location.pathname;
    try {
      const result = await liveApi.enquiry({
        enquiry_type: kind === "flights" ? "flight" : kind === "hotels" ? "hotel" : kind === "visas" ? "visa" : kind === "transfers" ? "transfer" : kind === "corporate" ? "corporate" : kind === "holidays" ? "holiday" : kind === "tours" ? "tour" : "custom_trip",
        customer_name: String(form.get("name") || ""),
        whatsapp: String(form.get("contact") || ""),
        subject: subject || `${kind.replaceAll("-", " ")} website enquiry`,
        notes: String(form.get("details") || ""),
        details: { ...(transferInterest ? { transfer_interest: transferInterest, price_status: "indicative_pending_confirmation" } : {}), ...enquiryOrigin(sourcePage, fromBar && !fixedSourcePage ? "enquiry_bar" : "website_form", window.location.pathname) },
        consent_contact: true,
      });
      setReference(result.enquiry.public_ref);
      target.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your enquiry could not be sent.");
    } finally { setPending(false); }
  }
  if (reference) return <div className="reference-box"><span>Navigeto One reference</span><strong>{reference}</strong><p>Your request is saved for the Navigeto team.</p><EnquiryRecoveryActions onReset={()=>{setReference("");setError("");}}/></div>;
  return <form onSubmit={submit}><BotTrapField/>{transferInterest&&<p className="enquiry-selection" role="status"><strong>{transferInterest.vehicle}</strong> selected. Add your contact and travel details to request a quote. Availability is confirmed by our team.</p>}<input ref={nameRef} autoComplete="name" name="name" aria-label="Name" placeholder="Your name" required/><input type="tel" autoComplete="tel" name="contact" aria-label="WhatsApp number" placeholder="WhatsApp number with country code" required/><textarea key={transferNotes} defaultValue={transferNotes} name="details" aria-label="Trip details" placeholder="Dates, destination and what matters to you" rows={4}/>{error && <><p role="alert">{error}</p><EnquiryRecoveryActions disabled={pending} onReset={()=>setError("")}/></>}<button className="button button-gold" type="submit" disabled={pending}>{pending ? "Sending to Navigeto One…" : "Send enquiry"}</button></form>;
}

export function LegalPage({kind}:{kind:"privacy"|"terms"}) {
 const privacy=kind==="privacy";
 return <section className="legal shell"><p className="eyebrow">Navigeto Travels</p><h1>{privacy?"How Navigeto handles website enquiries.":"Important information before confirming travel services."}</h1><p className="lede">{privacy?"We collect only the information needed to respond, plan and operate requested travel services.":"These terms explain quotations, payments, changes, supplier conditions and traveller responsibilities."}</p>
 {[
   [privacy?"Information we collect":"Quotations and availability",privacy?"Contact details, traveller preferences and trip information you choose to provide.":"All services remain subject to availability until confirmed in writing and any required payment is received."],
   [privacy?"How it is used":"Prices and payments",privacy?"To answer enquiries, prepare quotations, coordinate bookings and provide support.":"Your quotation states inclusions, currency, payment schedule and applicable cancellation conditions."],
   [privacy?"Sharing and retention":"Changes and cancellations",privacy?"Information is shared only with relevant service providers where needed to deliver your trip.":"Supplier-specific rules apply and will be communicated before confirmation."],
   [privacy?"Your choices":"Traveller responsibility",privacy?"You may request access, correction or deletion by contacting info@navigeto.com.":"Travellers are responsible for valid passports, visas, insurance and timely arrival for booked services."],
 ].map(([h,p])=><article key={h}><h2>{h}</h2><p>{p}</p></article>)}
 </section>;
}

export function HomeSections(){
 const phase = useFestive()?.phase;
 const [config,setConfig]=useState<PublicSiteConfig>({});
 useEffect(()=>{let active=true;liveApi.siteConfig().then(value=>{if(active)setConfig(value)}).catch(()=>undefined);return()=>{active=false}},[]);
 const journeyMoments=[
  ["beach","The south coast","Barefoot days, quietly luxurious.","/tours/sri-lanka?theme=beach"],
  ["ella","Ella by rail","Blue trains through a world of green.","/tours/sri-lanka?theme=culture"],
  ["wildlife","The wild","Meet the island on its own terms.","/tours/sri-lanka?theme=wildlife"],
  ["heritage","Living history","Ancient stories, still unfolding.","/tours/sri-lanka?theme=culture"],
 ] as const;
 const worldDestinations=[
  ["KUL","Malaysia","City energy. Highland escapes."],["SIN","Singapore","Design, flavour and family fun."],
  ["BKK","Thailand","Culture, flavour and islands."],["SGN","Vietnam","Old stories. New energy."],
  ["DXB","United Arab Emirates","Desert light. City nights."],
 ] as const;
 const services=[
  ["hotel","01","Hotels","Handpicked stays with real rooms and live selling rates.","/hotels"],
  ["tour","02","Private tours","Journeys designed around the way you want to feel.","/tours"],
  ["flight","03","Flights","International routes, considered connections and human help.","/flights"],
  ["transfer","04","Transfers","A seamless welcome from airport to coast and hills.","/transfers"],
  ["visa","05","Visas","Clear requirements and practical support before you fly.","/visas"],
  ["custom","06","Tailor-made","Your whole holiday, shaped in one conversation.","/custom-trip"],
 ] as const;
 return <>
  {phase ? <FestiveHero phase={phase}/> : <section className="editorial-hero shell">
   <div className="editorial-hero-copy">
    <p className="eyebrow">{config.tagline || "Sri Lanka through a different lens"}</p>
    <h1>The luxury<br/>of getting<br/><em>a little lost.</em></h1>
    <div className="editorial-hero-note"><SketchArt variant="route"/><span>Beautiful places.<br/>Your own pace.</span></div>
    <div className="editorial-hero-bottom">
     {/* Real destination photography stays separate from decorative ink artwork. */}
     {/* eslint-disable-next-line @next/next/no-img-element */}
     <img src="/art/watercolour/sri-lanka-coast.webp" width="360" height="260" alt="Watercolour sketch of Galle and Sri Lanka’s south coast"/>
     <div><p>Private journeys.<br/>Beautiful stays.<br/>A slower way to see the world.</p><Link href="/custom-trip">Find your journey <span aria-hidden="true">↗</span></Link></div>
    </div>
   </div>
   <figure className="editorial-hero-photo">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/art/watercolour/sri-lanka.webp" width="1536" height="1024" fetchPriority="high" alt="Pen-and-watercolour illustration of Sri Lanka’s Nine Arch Bridge and tea country"/>
    <figcaption><span>01 / THE HILL COUNTRY</span><span>Go a little further.</span></figcaption>
    <span className="editorial-photo-stamp" aria-hidden="true">SRI LANKA<br/><b>Small island.<br/>Big stories.</b><i>〰</i></span>
   </figure>
  </section>}
  <div className="shell editorial-search"><BookingSearch/></div>
  <FestiveBand/>
  <section className="section shell editorial-places">
   <div className="editorial-section-heading"><div><p className="eyebrow">A place for every feeling</p><h2>Places to feel.</h2></div><Link href="/tours">Explore the island ↗</Link></div>
   <div className="editorial-places-grid">{journeyMoments.slice(0,3).map(([kind,label,description,href],index)=><Link key={kind} href={href} className={`editorial-place editorial-place-${kind}`}><div className={`editorial-place-photo journey-card-${kind}`}/><div><span>0{index+1}</span><h3>{label}</h3><b aria-hidden="true">↗</b></div><p>{description}</p></Link>)}</div>
  </section>
  <GuestAlbumTeaser/>
  <ReviewShowcase/>
  <HomeMarketplace/>
  <section className="section journey-section">
   <div className="shell">
    <div className="section-title journey-heading"><div><p className="eyebrow">Sri Lanka, frame by frame</p><h2>Come for the view.<br/><em>Stay for the feeling.</em></h2></div><p>Warm water in the morning, cool tea-country air by evening. We turn the island&apos;s contrasts into one effortless journey.</p></div>
    <div className="journey-grid">{journeyMoments.map(([className,label,title,href],index)=><Link href={href} className={`journey-card journey-card-${className}`} key={label}><span>0{index+1} / {label}</span><div><h3>{title}</h3><b>Discover this side of Sri Lanka <i aria-hidden="true">↗</i></b></div></Link>)}</div>
   </div>
  </section>
  <section className="section world-section">
   <div className="shell world-grid">
    <div className="world-copy"><p className="eyebrow">The world, from Colombo</p><h2>Sri Lanka is only<br/><em>the beginning.</em></h2><p>Flights, visa guidance and the kind of practical human support that makes a faraway place feel closer.</p><div className="hero-actions"><Link className="button button-gold" href="/flights">Find an international flight</Link><Link className="button button-dark-soft" href="/visas">Explore visa support</Link></div></div>
    <div className="destination-board" aria-label="Popular international destinations">
     <div className="destination-board-head"><span>Departing</span><b>Colombo · CMB</b><i>Live routes</i></div>
     {worldDestinations.map(([code,country,mood])=><Link className="destination-line" href={`/flights/search?origin=CMB&destination=${code}`} key={country}><span>{code}</span><div><b>{country}</b><small>{mood}</small></div><i aria-hidden="true">↗</i></Link>)}
    </div>
   </div>
  </section>
  <section className="section service-flow-section">
   <div className="shell">
    <div className="section-title service-flow-heading"><div><p className="eyebrow">One journey. One connected team.</p><h2>Every detail,<br/><em>in rhythm.</em></h2></div><p>Search independently or let us bring the whole journey together—without losing the personal service that makes travel feel easy.</p></div>
    <div className="service-flow-grid">{services.map(([kind,number,title,copy,href])=><Link className={`service-flow-card service-flow-${kind}`} href={href} key={title}><span>{number}</span><div><h3>{title}</h3><p>{copy}</p></div><b>Explore <i aria-hidden="true">↗</i></b></Link>)}</div>
   </div>
  </section>
  <AboutMeSection compact/>
  <section className="trust shell">{[["Navigeto One connected","Live public selling information"],["Human support","Real people when it matters"],["Clear pricing","Transparent selling rates"],["Flexible planning","Thoughtfully handled changes"]].map(([h,p],index)=><div key={h}><span>0{index+1}</span><p><b>{h}</b><small>{p}</small></p></div>)}</section>
 </>;
}
