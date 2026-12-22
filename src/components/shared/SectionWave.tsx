type SectionWaveTone = "tint" | "hero" | "cream" | "crimson";

export function SectionWave({ tone }: { tone: SectionWaveTone }) {
  return (
    <svg
      aria-hidden="true"
      className="section-wave"
      data-tone={tone}
      width="0"
      height="0"
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M0 54C160 86 286 90 450 58c188-37 281-48 457-13 192 39 328 40 533 6v49H0V54Z" />
    </svg>
  );
}
