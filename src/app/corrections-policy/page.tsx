import React from "react";
import type { Metadata } from "next";
import { EditorialInfoPage } from "@/components/EditorialInfoPage";

export const metadata: Metadata = { title: "Corrections Policy" };

export default function CorrectionsPolicyPage() {
  return (
    <EditorialInfoPage
      title="Corrections Policy"
      subtitle="Transparency when errors occur."
      sections={[
        {
          heading: "Prompt Corrections",
          body: "When a factual error is identified in any TOLLYLEAF article, our editorial desk updates the story promptly and records the updated timestamp.",
        },
        {
          heading: "Reporting an Error",
          body: "Readers may report inaccuracies to corrections@tollyleaf.com. Every request is reviewed by a senior editor.",
        },
      ]}
    />
  );
}
