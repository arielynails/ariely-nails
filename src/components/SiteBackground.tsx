const bubbles = [
  { left: "8%", size: 44, delay: 0, duration: 22 },
  { left: "22%", size: 28, delay: 4, duration: 18 },
  { left: "45%", size: 52, delay: 2, duration: 26 },
  { left: "68%", size: 32, delay: 7, duration: 20 },
  { left: "82%", size: 40, delay: 1, duration: 24 },
  { left: "55%", size: 24, delay: 9, duration: 16 },
  { left: "35%", size: 36, delay: 11, duration: 21 },
  { left: "92%", size: 20, delay: 5, duration: 19 },
] as const;

/** Fundo animado (rosa e bolhas). Não interfere em cliques. */
export function SiteBackground() {
  return (
    <div aria-hidden className="site-bg pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="site-bg-mesh" />
      <div className="site-bg-orb site-bg-orb-1" />
      <div className="site-bg-orb site-bg-orb-2" />
      <div className="site-bg-orb site-bg-orb-3" />
      <div className="site-bg-ring site-bg-ring-1" />
      <div className="site-bg-ring site-bg-ring-2" />
      <div className="site-bg-shimmer" />

      {bubbles.map((b, i) => (
        <span
          key={`b-${i}`}
          className="site-bg-bubble"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}

      {Array.from({ length: 12 }).map((_, i) => (
        <span
          key={`s-${i}`}
          className="site-bg-sparkle"
          style={{
            left: `${6 + i * 8}%`,
            top: `${12 + (i % 5) * 17}%`,
            animationDelay: `${i * 0.55}s`,
          }}
        />
      ))}
    </div>
  );
}