import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Study Jobs | IT Vakansiyalar va Dasturçilar Portali",
  description:
    "IT Center Surxondaryo Study Jobs — IT kompaniyalar uçun tayyor dasturçilar hamda dasturçilar uçun vakansiyalar va amaliyot portali.",
  openGraph: {
    title: "Study Jobs | IT Vakansiyalar va Dasturçilar Portali",
    description:
      "IT Center Surxondaryo karyera va rekruting platformasi — vakansiyalar, dasturçilar portfoliolari va tezkor ariza topşiriş.",
    url: "/jobs",
    images: [
      {
        url: "/og-preview.png",
        width: 1200,
        height: 630,
        alt: "Study Jobs — IT Center Surxondaryo",
      },
    ],
  },
};

export default function JobsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
