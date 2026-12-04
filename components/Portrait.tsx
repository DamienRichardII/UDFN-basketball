import Image from "next/image";
import type { Player } from "@/lib/types";

/** Official portrait when confirmed; otherwise a neutral UDFN placeholder (no guessing on identity). */
export default function Portrait({ player, sizes, priority }: { player: Player; sizes: string; priority?: boolean }) {
  if (player.portrait) {
    return <Image src={player.portrait} alt={`${player.name}, UDFN player`} fill sizes={sizes} priority={priority}
      unoptimized={player.portrait.startsWith("/uploads/")} style={{ objectPosition: "50% 30%" }} />;
  }
  const initials = player.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <span className="portrait-placeholder" role="img" aria-label={`${player.name} — official portrait to come`}>
      <span>{initials}</span>
    </span>
  );
}
