import type { Metadata } from "next";
import { Instrument_Serif, Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "800"],
});

/** The Zeil logo typeface, used only for the wordmark */
const instrumentSerif = Instrument_Serif({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Zeil — Sockerfri energidryck",
  description:
    "Zeil är en sockerfri energidryck med 180 mg koffein, sex B-vitaminer och 10 kcal i varje burk på 330 ml.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sv" className={`${poppins.variable} ${instrumentSerif.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Marks that JS runs, so elements GSAP reveals on load can start hidden */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
