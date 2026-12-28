import type { Metadata } from "next";
import { accessionFont, machineFont, readFont, thoughtFont } from "@/design/fonts";
import { RoomWeather } from "@/features/atmosphere/RoomWeather";
import { MachineStrip } from "@/features/chrome/MachineStrip";
import "./globals.css";

export const metadata: Metadata = {
  title: "NarratorNeedsHelp",
  description:
    "A living archive of thoughts, letters, memories, and unfinished sentences. No moral lessons. No edits.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${thoughtFont.variable} ${readFont.variable} ${machineFont.variable} ${accessionFont.variable}`}
    >
      <body>
        <a className="skip-link" href="#main">
          Skip to the archive
        </a>
        <RoomWeather />
        <div className="room-grain" aria-hidden="true" />
        {children}
        <MachineStrip />
      </body>
    </html>
  );
}
