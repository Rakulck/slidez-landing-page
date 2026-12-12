import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import LookScreen from "@/components/explore/LookScreen";
import { getLook } from "@/lib/explore-looks";
import { EXPLORE_ENABLED } from "@/lib/features";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ o?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const look = getLook((await params).id);
  return {
    title: look ? `${look.caption} · Style this look | Slidez` : "Look not found | Slidez",
    description: "Style an inspiration look for your occasion, then browse similar looks.",
    // sample content for now: keep these out of search until real looks are wired in
    robots: { index: false, follow: true },
  };
}

export default async function LookPage({ params, searchParams }: Props) {
  if (!EXPLORE_ENABLED) notFound();
  const look = getLook((await params).id);
  if (!look) notFound();
  const { o } = await searchParams;

  return (
    <>
      <Navbar />
      <div data-nav-theme="light-bg">
        {/* keyed so moving between looks starts fresh */}
        <LookScreen key={look.id} look={look} initialOccasion={typeof o === "string" ? o : undefined} />
      </div>
      <Footer />
    </>
  );
}
