import { Suspense } from "react";
import ComplaintEdit from "./ComplaintEdit";

export function generateStaticParams() {
  return [{ id: "_" }];
}

function EditFallback() {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--gov-primary)] border-t-transparent" />
    </div>
  );
}

export default function ComplaintEditPage({ params }: { params: { id: string } }) {
  return (
    <Suspense fallback={<EditFallback />}>
      <ComplaintEdit paramId={params.id} />
    </Suspense>
  );
}
