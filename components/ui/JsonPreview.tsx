import { Card } from "@/components/ui/card";

type JsonPreviewProps = {
  title: string;
  value: unknown;
};

export function JsonPreview({ title, value }: JsonPreviewProps) {
  return (
    <Card>
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">{title}</p>
      <pre className="overflow-x-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">
        {JSON.stringify(value ?? {}, null, 2)}
      </pre>
    </Card>
  );
}
