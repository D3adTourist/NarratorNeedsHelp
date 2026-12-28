import { Azeret_Mono, Fraunces, Newsreader, Schibsted_Grotesk } from "next/font/google";

export const thoughtFont = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-thought",
  display: "swap",
});

export const readFont = Newsreader({
  subsets: ["latin"],
  variable: "--font-read",
  display: "swap",
});

export const machineFont = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-machine",
  display: "swap",
});

export const accessionFont = Azeret_Mono({
  subsets: ["latin"],
  variable: "--font-accession",
  display: "swap",
});
