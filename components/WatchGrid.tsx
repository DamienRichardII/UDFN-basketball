import type { Video } from "@/lib/types";
import VideoPlayer from "./VideoPlayer";

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

/** YouTube games, click-to-play inside the site (nothing loads from YouTube until the visitor presses play). */
export default function WatchGrid({ videos, youtube }: { videos: Video[]; youtube: string }) {
  if (!videos.length) return <p className="muted">Games coming soon. <a className="link" href={youtube} target="_blank" rel="noopener noreferrer">Watch UDFN on YouTube</a></p>;
  return (
    <div className="watch-grid">
      {videos.map((v) => (
        <VideoPlayer key={v.youtubeId || v.title} title={v.title} youtubeId={v.youtubeId} src={v.src} poster={v.poster || (v.youtubeId ? thumb(v.youtubeId) : "")} fallbackHref={youtube} sizes="(max-width: 760px) 100vw, 33vw" />
      ))}
    </div>
  );
}
