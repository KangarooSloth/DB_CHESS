import { BADGE_CONFIG } from "../lib/ratings";

export default function RatingBadge({ rating, size = 18 }) {
  const cfg = BADGE_CONFIG[rating];
  if (!cfg) return null;
  return (
    <span
      title={rating}
      aria-hidden="true"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: "50%",
        fontSize: size * 0.56,
        fontWeight: 900,
        backgroundColor: cfg.bg,
        color: cfg.color,
        flexShrink: 0,
        lineHeight: 1,
      }}
    >
      {cfg.icon}
    </span>
  );
}
