"use client";

import Link from "next/link";
import { useState } from "react";
import type { HotelOnRequest } from "@/lib/live-api";
import { hotelProfileHref } from "@/lib/hotel-navigation";

const PAGE = 12;

/** Hotels open for the dates whose full price must come from the team, for example over New Year. */
export function HotelsOnRequest({ hotels, total, search, onAsk }: {
  hotels: HotelOnRequest[];
  /** Everything found; the service sends at most 100. */
  total: number;
  search: string;
  onAsk: (hotel: HotelOnRequest) => void;
}) {
  const [visible, setVisible] = useState(PAGE);
  if (!hotels.length) return null;
  const messages = [...new Set(hotels.map((hotel) => hotel.message))];
  const count = Math.max(total, hotels.length);
  return <section className="hotels-on-request" aria-labelledby="hotels-on-request-title">
    <div className="results-head"><div>
      <p className="eyebrow">{count} {count === 1 ? "hotel" : "hotels"} for your dates</p>
      <h2 id="hotels-on-request-title">Price on request</h2>
      {messages.length === 1 && <p>{messages[0].replace(/^Price on request: \w/, (start) => start.slice(-1).toUpperCase())}</p>}
    </div></div>
    <div className="hotel-grid">{hotels.slice(0, visible).map((hotel) => {
      const params = new URLSearchParams(search);
      params.set("hotel", hotel.hotel_name);
      const profileHref = hotelProfileHref(hotel.public_slug, params);
      const imageStyle = hotel.cover_image_url ? { backgroundImage: `url("${hotel.cover_image_url}")` } : undefined;
      const badge = hotel.hotel_category && <span>{hotel.hotel_category}</span>;
      return <article className="hotel-card" key={`${hotel.hotel_name}|${hotel.destination}`}>
        {profileHref && imageStyle
          ? <Link href={profileHref} prefetch={false} className="hotel-image" style={imageStyle} aria-label={`View ${hotel.hotel_name}`}>{badge}</Link>
          : <div className="hotel-image" style={imageStyle}>{badge}</div>}
        <div className="hotel-body">
          <p className="eyebrow">{hotel.destination || "Sri Lanka"}</p>
          <h3>{hotel.hotel_name}</h3>
          {messages.length > 1 && <p>{hotel.message}</p>}
          <div className="hotel-price"><b>Price on request</b>
            <div className="hotel-card-actions">
              {profileHref && <Link className="button button-soft" prefetch={false} href={profileHref}>View hotel</Link>}
              <button type="button" className="button button-primary" aria-label={`Ask for a quote for ${hotel.hotel_name}`} onClick={() => onAsk(hotel)}>Ask for a quote</button>
            </div>
          </div>
        </div>
      </article>;
    })}</div>
    {(hotels.length > visible || count > hotels.length) && <div className="tour-load-more">
      <p role="status">Showing {Math.min(visible, hotels.length)} of {count} hotels{visible >= hotels.length ? ". Search a place or hotel name to see the others." : ""}</p>
      {hotels.length > visible && <button type="button" className="button button-primary" onClick={() => setVisible((shown) => shown + PAGE)}>Show more hotels</button>}
    </div>}
  </section>;
}
