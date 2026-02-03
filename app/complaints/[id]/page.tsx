import { Suspense } from "react";
import ComplaintDetail from "./ComplaintDetail";

export function generateStaticParams() {
  return [{ id: "_" }];
}

function DetailFallback() {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--gov-primary)] border-t-transparent" />
    </div>
  );
}

export default function ComplaintDetailPage({ params }: { params: { id: string } }) {
  return (
    <Suspense fallback={<DetailFallback />}>
      <ComplaintDetail paramId={params.id} />
    </Suspense>
  );
}
