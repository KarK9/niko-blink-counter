export function rivalryLine({ nikoCount, userCount, streakMs }) {
  if (userCount === 0 && nikoCount > 0) return "Niko: 1 — You: 0. Skill issue.";

  if (nikoCount === userCount) return "It’s a tie. Nature is healing.";

  if (nikoCount > userCount) {
    const gap = nikoCount - userCount;
    if (gap >= 50) return "Niko is laps ahead. Are you even conscious?";
    if (gap >= 10) return "Niko is winning. Blink harder.";
    return "Niko is slightly winning. Suspicious.";
  }

  // userCount > nikoCount
  if (streakMs > 60_000) return "You’re winning AND you haven’t blinked? medically concerning.";
  return "You’re winning. Niko is offended.";
}
