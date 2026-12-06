import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: `${profile.shortName} — Curriculum Vitae`,
  alternates: {
    canonical: "/cv",
  },
  openGraph: {
    title: `${profile.shortName} — Curriculum Vitae`,
    description: `Printable CV for ${profile.shortName}, ${profile.role} in ${profile.location}.`,
    url: "/cv",
    siteName,
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${profile.shortName} — ${profile.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.shortName} — Curriculum Vitae`,
    description: `Printable CV for ${profile.shortName}, ${profile.role} in ${profile.location}.`,
    images: ["/og-image.png"],
  },
};

export default function CvLayout({ children }: { children: React.ReactNode }) {
  return children;
}
