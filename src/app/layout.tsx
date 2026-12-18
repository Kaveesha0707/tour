import type { Metadata } from "next";
import { La_Belle_Aurore, Langar, Poppins } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WhatsAppButton from "@/components/WhatsAppButton";
import CookieBanner from "@/components/consent/CookieBanner";
import Analytics from "@/components/tracking/Analytics";
import GoogleTranslate from "@/components/language/GoogleTranslate";
import { CurrencyProvider } from "@/components/currency/CurrencyProvider";
import { getRates } from "@/lib/rates";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

// Script font used for small section labels on the live site ("Testimonials", "Our Blog").
const langar = Langar({
  variable: "--font-langar",
  subsets: ["latin"],
  weight: "400",
});

// Handwriting font for section labels on the About and Contact pages ("Welcome To Ceylon Explore Guide").
const aurore = La_Belle_Aurore({
  variable: "--font-belle",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Ceylon Explore Guide – Sri Lanka Tours, Safaris & Day Trips",
  description: "Private Sri Lanka tours, wildlife safaris and day trips with local guides.",
  // Staging: keep out of search engines until launch.
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const rates = await getRates();
  return (
    <html lang="en" className={`${poppins.variable} ${langar.variable} ${aurore.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <CurrencyProvider rates={rates}>
          <Header />
          {children}
          <Footer />
          <WhatsAppButton />
          <CookieBanner />
          <Analytics />
          <GoogleTranslate />
        </CurrencyProvider>
      </body>
    </html>
  );
}
