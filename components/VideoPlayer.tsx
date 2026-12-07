"use client";
import Image from "next/image";
import { useState } from "react";
import { Play } from "./Icons";

/** Click-to-play trailer: nothing loads (and nothing plays, no sound) until the visitor asks for it. */
export default function VideoPlayer({ title, src, youtubeId, poster, fallbackHref, sizes = "(max-width: 900px) 100vw, 66vw" }: { title: string; src?: string; youtubeId?: string; poster: string; fallbackHref?: string; sizes?: string }) {
  const [playing, setPlaying] = useState(false);
  const playable = !!(src || youtubeId);
  return (
    <figure className="video">
      <div className="video__frame">
        {playing && src ? (
          <video src={src} controls autoPlay playsInline preload="metadata" poster={poster || undefined} aria-label={title} />
        ) : playing && youtubeId ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`} title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        ) : (
          <>
            {poster
              ? <Image src={poster} alt="" fill sizes={sizes} unoptimized={poster.startsWith("http") && !poster.startsWith("https://i.ytimg.com/")} />
              : src ? <video src={`${src}#t=1`} preload="metadata" muted playsInline aria-hidden="true" className="video__still" /> : null}
            {playable ? (
              <button className="video__play" onClick={() => setPlaying(true)}>
                <span className="video__play-icon"><Play /></span>
                <span>Play {title}</span>
              </button>
            ) : (
              <div className="video__pending">
                <span className="eyebrow">Trailer coming soon</span>
                {fallbackHref && <a className="btn btn-ghost btn-sm" href={fallbackHref} target="_blank" rel="noopener noreferrer">Watch UDFN on YouTube</a>}
              </div>
            )}
          </>
        )}
      </div>
      <figcaption>{title}</figcaption>
    </figure>
  );
}
