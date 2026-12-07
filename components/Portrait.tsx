import Image from "next/image";
import type { Player } from "@/lib/types";

/** Square face crop made for small circles (leaderboard, results), when one exists for a site portrait. */
function avatarOf(src: string) {
  const m = src.match(/^\/images\/players\/([\w-]+\.jpg)$/);
  return m ? `/images/players/avatars/${m[1]}` : null;
}

/** Official portrait when confirmed; otherwise a neutral UDFN placeholder (no guessing on identity). */
export default function Portrait({ player, sizes, priority, avatar }: { player: Player; sizes: string; priority?: boolean; avatar?: boolean }) {
  if (player.portrait) {
    const face = avatar ? avatarOf(player.portrait) : null;
    return <Image src={face || player.portrait} alt={`${player.name}, UDFN player`} fill sizes={sizes} priority={priority}
      unoptimized={player.portrait.startsWith("/uploads/")} style={{ objectPosition: face ? "50% 50%" : "50% 30%" }} />;
  }
  const initials = player.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <span className="portrait-placeholder" role="img" aria-label={`${player.name} — official portrait to come`}>
      <span>{initials}</span>
    </span>
  );
}
