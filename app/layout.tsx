import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";

const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-bangla"
});

export const metadata: Metadata = {
  title: "SignWise: টাকা দেওয়ার আগে। সই করার আগে। আপনার অধিকার জানুন।",
  description:
    "বিদেশি চাকরির অফার বা বাসা ভাড়ার চুক্তি আপলোড করুন এবং ঝুঁকি, সমস্যাযুক্ত শর্ত ও যাচাইয়ের ধাপ সহজ বাংলায় পান।"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={hind.variable}>
      <body className="font-bangla">{children}</body>
    </html>
  );
}
