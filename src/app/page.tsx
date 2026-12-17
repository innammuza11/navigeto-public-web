import type { Metadata } from "next";
import { HomeSections } from "@/components/page-sections";
import { SiteShell } from "@/components/site-shell";
import { seoMetadata } from "@/lib/seo";
import { AnswerFaq } from "@/components/answer-faq";
import { HUB_FAQS } from "@/lib/answer-engine";

// Pre-render the current edition so the browser requests just one hero painting.
export const revalidate = 600;
export const metadata: Metadata = seoMetadata("/");
export default function Home() {
  return <SiteShell initialDate={new Date()}>
    <HomeSections/>
    <AnswerFaq {...HUB_FAQS["/"]}/>
  </SiteShell>;
}
