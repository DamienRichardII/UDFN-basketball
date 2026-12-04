import type { Metadata } from "next";
import Image from "next/image";
import { getSite } from "@/lib/content";
import ContactForm from "@/components/ContactForm";
import { Instagram, YouTube } from "@/components/Icons";

export const metadata: Metadata = { title: "Contact", description: "Players, sponsors, partners and media: get in touch with UDFN Basketball." };

export default async function Contact() {
  const { settings } = await getSite();
  return (
    <section className="section page-top contact">
      <div className="contact__bg" aria-hidden="true"><Image src="/images/photos/crowd-bench.jpg" alt="" fill sizes="100vw" /></div>
      <div className="wrap split split--wide">
        <div>
          <h1 className="display">Contact</h1>
          <p className="lead">Get in touch.</p>
          <p>Players, sponsors, partners, media or general questions — we’d love to hear from you.</p>
          <ul className="contact-list">
            <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
            <li><a href={settings.instagram} target="_blank" rel="noopener noreferrer"><Instagram /> {settings.instagramHandle}</a></li>
            <li><a href={settings.youtube} target="_blank" rel="noopener noreferrer"><YouTube /> {settings.youtubeHandle}</a></li>
          </ul>
        </div>
        <ContactForm email={settings.email} />
      </div>
    </section>
  );
}
