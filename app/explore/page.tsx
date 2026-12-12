import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EXPLORE_ENABLED } from "@/lib/features";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import ExploreClient from "@/components/explore/ExploreClient";
import { CANONICAL_BASE } from "@/lib/outfit-pages";

const TITLE = "Explore Outfit Inspiration | Slidez";
const DESCRIPTION =
  "Browse and search outfit inspiration by occasion, then style any look on you with Slidez.";
const CANONICAL = `${CANONICAL_BASE}/explore`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "website",
    siteName: "Slidez",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    site: "@slidez_social",
  },
};

export default function ExplorePage() {
  // sample-fixture gallery: preview only, 404 on the live site
  if (!EXPLORE_ENABLED) notFound();
  return (
    <>
      <Navbar />
      <div data-nav-theme="light-bg">
        {/* ExploreClient reads ?q=&o=&a= from the URL, which needs a Suspense boundary */}
        <Suspense fallback={null}>
          <ExploreClient />
        </Suspense>
      </div>
      <Footer />
    </>
  );
}
