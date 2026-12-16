import type { Metadata } from "next";
import { Hub } from "@/components/game/Hub";

export const metadata: Metadata = {
  title: "北棟 理数科B組",
  robots: { index: false, follow: false },
};

export default function NorthPage() {
  return <Hub />;
}
