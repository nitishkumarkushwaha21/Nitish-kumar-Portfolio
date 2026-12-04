import type { Metadata } from "next";
import { ContactSection } from "@/components/features/contact/contact-section";
import { site } from "@/content/site";

const copy = site.sections.contact;

export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
  alternates: { canonical: "/contact" },
  openGraph: { title: copy.title, description: copy.description, url: "/contact" },
};

export default function ContactPage() {
  return <ContactSection />;
}
