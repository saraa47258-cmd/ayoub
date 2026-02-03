import { Suspense } from "react";
import EventEdit from "./EventEdit";

export function generateStaticParams() {
  return [{ id: "_" }];
}

function EventEditFallback() {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--gov-primary)] border-t-transparent" />
    </div>
  );
}

export default function EventEditPage({ params }: { params: { id: string } }) {
  return (
    <Suspense fallback={<EventEditFallback />}>
      <EventEdit paramId={params.id} />
    </Suspense>
  );
}
