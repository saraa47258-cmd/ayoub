import { Suspense } from "react";
import ComplaintActionsContent from "./ComplaintActionsContent";

function ActionsFallback() {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-gov-primary border-t-transparent" />
    </div>
  );
}

export default function ComplaintActionsPage() {
  return (
    <Suspense fallback={<ActionsFallback />}>
      <ComplaintActionsContent />
    </Suspense>
  );
}
