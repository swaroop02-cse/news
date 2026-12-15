import React from "react";
import type { Metadata } from "next";
import { EditorialInfoPage } from "@/components/EditorialInfoPage";

export const metadata: Metadata = { title: "Advertise With Us" };

export default function AdvertisePage() {
  return (
    <EditorialInfoPage
      title="Advertise With TOLLYLEAF"
      subtitle="Connect with engaged readers across Andhra Pradesh, Telangana, India, and the global Telugu diaspora."
      sections={[
        {
          heading: "Editorial Sponsorships & Display",
          body: "Partner with TOLLYLEAF for brand-safe display placements, regional edition sponsorships, and education/career spotlight campaigns.",
        },
        {
          heading: "Media Kit & Inquiries",
          body: "Contact our commercial partnerships desk at advertise@tollyleaf.com for audience demographics, campaign formats, and rate cards.",
        },
      ]}
    />
  );
}
