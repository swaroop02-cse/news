import React from "react";
import type { Metadata } from "next";
import { EditorialInfoPage } from "@/components/EditorialInfoPage";

export const metadata: Metadata = { title: "About Tollyleaf" };

export default function AboutPage() {
  return (
    <EditorialInfoPage
      title="About TOLLYLEAF"
      subtitle="News. Truth. Perspective."
      sections={[
        {
          heading: "Our Mission",
          body: "TOLLYLEAF is an independent digital newsroom dedicated to accurate, timely, and contextual journalism across Andhra Pradesh, Telangana, India, Tollywood, and global affairs.",
        },
        {
          heading: "Regional Depth, Global Perspective",
          body: "From Amaravati and Hyderabad policy decisions to district-level developments, Telugu cinema, competitive examinations, and international diplomacy, our desks connect local impact with global context.",
        },
        {
          heading: "Editorial Independence",
          body: "Our reporting is guided by verification, source attribution, and transparent corrections. Syndicated dispatches are clearly attributed to their original publishers with direct source links.",
        },
      ]}
    />
  );
}
