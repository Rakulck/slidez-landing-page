// Left-margin list of the home page's feature sections (desktop only), shown once
// the scroll leaves the hero. One word each, so it stays clear of Explore's cards.
// A click lands on the section fully revealed; the href is its anchor, for a new tab.

/** In scene order, from scene step 1 (step 0 is the hero). */
const SECTIONS = [
  { href: "#how-it-works", label: "Style", name: "How we style" },
  { href: "#ai-stylist", label: "Stylist", name: "AI Stylist" },
  { href: "#share-inspiration", label: "Share", name: "Share inspiration" },
  { href: "#explore-outfit-ideas", label: "Explore", name: "Explore" },
] as const;

export default function SectionRail({
  step,
  onJump,
}: {
  step: number;
  onJump: (step: number) => void;
}) {
  return (
    <nav
      className={`secnav${step === 0 ? " off" : ""}`}
      aria-label="Page sections"
    >
      {SECTIONS.map(({ href, label, name }, i) => (
        <a
          key={href}
          href={href}
          aria-label={name}
          aria-current={step === i + 1 ? "location" : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onJump(i + 1);
          }}
        >
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
