import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import StylistToolHeroSection, {
  type StylistToolHeroSectionProps,
} from "@/components/features/ai-stylist/StylistToolHeroSection";

const PROMPTS = ["What are you dressing for?"];

/**
 * The AI Stylist page's layout, shared by every landing page: the same hero (title bottom-left,
 * models and prompt centred), a white rounded sheet for the content, then the footer.
 */
export default function LandingShell({
  hero,
  children,
}: {
  hero: Omit<StylistToolHeroSectionProps, "copyBottomLeft" | "chips" | "large">;
  children: React.ReactNode;
}) {
  return (
    <main className="overflow-clip">
      <Navbar />
      <StylistToolHeroSection {...hero} prompts={hero.prompts ?? PROMPTS} copyBottomLeft chips={[]} />
      <section data-nav-theme="light-bg" className="relative z-20 -mt-10 rounded-t-[2.5rem] overflow-clip bg-white">
        {children}
      </section>
      <div className="relative z-[65] -mt-10 rounded-t-[2.5rem] overflow-hidden">
        <Footer />
      </div>
    </main>
  );
}
