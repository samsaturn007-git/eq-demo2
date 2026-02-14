import { Card } from "@/components/ui/card";

type JsonPreviewProps = {
  title: string;
  value: unknown;
};

export function JsonPreview({ title, value }: JsonPreviewProps) {
  return (
    <Card>
      <p className="mb-2 text-xs uppercase tracking-[0.1em] text-slate-500">{title}</p>
      <pre className="overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs text-slate-800">
        {JSON.stringify(value ?? {}, null, 2)}
      </pre>
    </Card>
  );
}
