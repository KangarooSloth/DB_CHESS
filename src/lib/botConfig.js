export function getBotConfigFromElo(elo) {
  const ratio = Math.max(0, Math.min(1, (elo - 200) / 2400));
  const skill = Math.round(ratio * 20);
  const depth = Math.max(1, Math.round(1 + ratio * 12));

  let title = "Grandmaster";
  if (elo < 600) title = "Beginner";
  else if (elo < 1000) title = "Casual";
  else if (elo < 1400) title = "Intermediate";
  else if (elo < 1800) title = "Club Player";
  else if (elo < 2200) title = "Master";

  return { elo, skill, depth, title };
}
