import type { ReactNode } from "react";
import { PageFrame } from "@/components/PageFrame";

export default function WorkLayout({ children }: { children: ReactNode }) {
  return <PageFrame>{children}</PageFrame>;
}
