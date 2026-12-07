import Image from "next/image";

/**
 * Full-bleed background photo behind the top of a page (as in the mockup), darkened so text stays readable.
 * `side` keeps the subject of the photo on the right and the text column on the left dark.
 */
export default function PageBackdrop({ src, position = "50% 35%", side = false, blur = false, mono = false }: { src: string; position?: string; side?: boolean; blur?: boolean; mono?: boolean }) {
  return (
    <div className={`backdrop${side ? " backdrop--side" : ""}${blur ? " backdrop--blur" : ""}${mono ? " backdrop--mono" : ""}`} aria-hidden="true">
      <Image src={src} alt="" fill sizes="100vw" priority style={{ objectPosition: position }} />
    </div>
  );
}
