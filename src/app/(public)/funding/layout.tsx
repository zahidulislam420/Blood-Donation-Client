import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Funding",
};

export default function FundingLayout({ children }: { children: ReactNode }) {
  return children;
}
