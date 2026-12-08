/**
 * Rulebook key points for the About page. Edited in the admin as plain text:
 * a line starting with "#" opens a section, every other non-empty line is a point ("- " optional).
 */
export const DEFAULT_RULEBOOK_PDF = "/media/udfn-rulebook.pdf";

export const DEFAULT_RULEBOOK_TEXT = "# Scoring\n- Inside the arc: 2 points. Outside the arc: 3 points. Free throws: 1 point.\n- First to 30 wins — no game clock. Games may end on a free throw.\n- Halftime when a player reaches 15 points (2-minute break).\n\n# Check-ups & possession\n- Every possession starts with a referee-controlled check-up, both feet behind the three-point line.\n- 7–10 seconds to shoot or dribble after receiving the ball.\n- Coin flip decides the first possession. Rules follow FIBA standards adapted for 1v1.\n\n# Dribbles\n- Maximum four dribbles per possession — a fifth is a turnover.\n- Once dribbles are used, shoot within five seconds.\n\n# Fouls\n- Shooting, and-one and back-to-back non-shooting fouls: 1 free throw.\n- Intentional, unsportsmanlike or technical fouls: 1 free throw and the offence keeps the ball.\n- Physicality refereed to FIBA 3x3 standards. Basketball trash talk is allowed.\n\n# Timeouts\n- Two timeouts per half (60–90 seconds).\n- Up to two medical timeouts of five minutes each.";

export function parseRulebook(text: string): [string, string[]][] {
  const out: [string, string[]][] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) { out.push([line.replace(/^#+\s*/, ""), []]); continue; }
    if (!out.length) out.push(["Rules", []]);
    out[out.length - 1][1].push(line.replace(/^[-*•]\s*/, ""));
  }
  return out.filter(([h, items]) => h && items.length);
}
