import { CmsHtmlPage, cmsMetadata } from "@/components/CmsHtmlPage";

export const generateMetadata = () =>
  cmsMetadata(
    "founder",
    "https://trooba.com/about/founder",
    "https://trooba.com/about/founder",
  );

export default function FounderPage() {
  return (
    <CmsHtmlPage
      slug="founder"
      current="founder"
      canonical="https://trooba.com/about/founder"
      ogUrl="https://trooba.com/about/founder"
    />
  );
}
