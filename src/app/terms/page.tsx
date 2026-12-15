import React from "react";
import type { Metadata } from "next";
import { EditorialInfoPage } from "@/components/EditorialInfoPage";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <EditorialInfoPage
      title="Terms and Conditions"
      subtitle="Guidelines for using TOLLYLEAF."
      sections={[
        {
          heading: "Content & Attribution",
          body: "Original TOLLYLEAF articles are protected by copyright. Syndicated summaries link directly to their respective original publishers and remain the intellectual property of those organizations.",
        },
        {
          heading: "Acceptable Use",
          body: "Automated scraping, unauthorized redistribution, or attempts to compromise newsroom infrastructure are prohibited.",
        },
      ]}
    />
  );
}
