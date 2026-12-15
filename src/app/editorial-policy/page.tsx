import React from "react";
import type { Metadata } from "next";
import { EditorialInfoPage } from "@/components/EditorialInfoPage";

export const metadata: Metadata = { title: "Editorial Policy" };

export default function EditorialPolicyPage() {
  return (
    <EditorialInfoPage
      title="Editorial Policy"
      subtitle="Our standards for accuracy, verification, and source attribution."
      sections={[
        {
          heading: "Verification & Sourcing",
          body: "Every original TOLLYLEAF report is reviewed by a desk editor prior to publication. Syndicated stories from authorized RSS feeds and wire services carry explicit source attribution and original publication timestamps.",
        },
        {
          heading: "No Fabricated Updates",
          body: "TOLLYLEAF never fabricates breaking news, timestamps, quotes, or live updates. Automated feeds are strictly labeled with their originating news organization.",
        },
        {
          heading: "Impartiality",
          body: "News coverage is separated from opinion and analysis. Political and policy reporting reflects multiple perspectives and verified official records.",
        },
      ]}
    />
  );
}
