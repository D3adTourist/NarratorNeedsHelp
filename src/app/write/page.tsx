import { Suspense } from "react";
import { WritingDesk } from "@/features/writing/WritingDesk";

export default function WritePage() {
  return (
    <Suspense>
      <WritingDesk />
    </Suspense>
  );
}
