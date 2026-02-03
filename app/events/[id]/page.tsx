import { Suspense } from "react";
import EventDetail from "./EventDetail";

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

export default function EventDetailPage({ params }: { params: { id: string } }) {
  return (
    <Suspense fallback={<DetailFallback />}>
      <EventDetail paramId={params.id} />
    </Suspense>
  );
}
