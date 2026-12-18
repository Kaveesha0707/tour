import WpPageView, { wpPageMetadata } from "@/components/pages/WpPageView";

// /cancellation-policy/ – text comes from the WordPress page of the same name, so edits there show up here.
export const generateMetadata = () => wpPageMetadata("cancellation-policy");

export default function Page() {
  return <WpPageView slug="cancellation-policy" />;
}
