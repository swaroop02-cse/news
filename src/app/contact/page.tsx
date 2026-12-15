import React from "react";
import type { Metadata } from "next";
import { EditorialInfoPage } from "@/components/EditorialInfoPage";

export const metadata: Metadata = { title: "Contact Us" };

export default function ContactPage() {
  return (
    <EditorialInfoPage
      title="Contact TOLLYLEAF"
      subtitle="Reach our editorial desks, newsroom tips line, and reader support."
      sections={[
        {
          heading: "Editorial & News Tips",
          body: "Email: newsdesk@tollyleaf.com — Share verified press releases, regional developments, or story tips for Andhra Pradesh, Telangana, and National desks.",
        },
        {
          heading: "Corrections & Feedback",
          body: "Email: corrections@tollyleaf.com — If you spot a factual error or broken attribution, please include the article URL and supporting documentation.",
        },
        {
          heading: "Newsroom Bureaus",
          body: "Hyderabad Bureau: Banjara Hills Road No. 12, Hyderabad, Telangana • Amaravati & Vijayawada Desk: MG Road, Vijayawada, Andhra Pradesh.",
        },
      ]}
    />
  );
}
