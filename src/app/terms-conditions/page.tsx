import WpPageView, { wpPageMetadata } from "@/components/pages/WpPageView";

// /terms-conditions/ – text comes from the WordPress page of the same name, so edits there show up here.
export const generateMetadata = () => wpPageMetadata("terms-conditions");

export default function Page() {
  return <WpPageView slug="terms-conditions" />;
}
