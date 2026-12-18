import WpPageView, { wpPageMetadata } from "@/components/pages/WpPageView";

// /privacy-policy/ – text comes from the WordPress page of the same name, so edits there show up here.
export const generateMetadata = () => wpPageMetadata("privacy-policy");

export default function Page() {
  return <WpPageView slug="privacy-policy" />;
}
