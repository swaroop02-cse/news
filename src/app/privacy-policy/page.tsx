import React from "react";
import type { Metadata } from "next";
import { EditorialInfoPage } from "@/components/EditorialInfoPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <EditorialInfoPage
      title="Privacy Policy"
      subtitle="How TOLLYLEAF handles reader accounts, bookmarks, and newsletter preferences."
      sections={[
        {
          heading: "Information We Collect",
          body: "When you create a reader account or subscribe to our newsletter, we store your name, email address, and saved bookmarks/reading history solely to provide personalized newsroom features.",
        },
        {
          heading: "Cookies & Sessions",
          body: "We use secure HTTP-only session cookies for authentication and local browser storage for theme preferences (light/dark mode).",
        },
      ]}
    />
  );
}
