import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bayu Erich — Curriculum Vitae",
  alternates: {
    canonical: "/cv",
  },
  openGraph: {
    title: "Bayu Erich — Curriculum Vitae",
    description: "Printable CV for Bayu Erich, backend engineer in Jakarta, Indonesia.",
    url: "/cv",
    siteName: "bayue.my.id",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Bayu Erich — Backend Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bayu Erich — Curriculum Vitae",
    description: "Printable CV for Bayu Erich, backend engineer in Jakarta, Indonesia.",
    images: ["/og-image.png"],
  },
};

export default function CvLayout({ children }: { children: React.ReactNode }) {
  return children;
}
