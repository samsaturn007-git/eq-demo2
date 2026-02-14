import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

type TableColumn = {
  key: string;
  label: string;
};

type TableProps = {
  columns: TableColumn[];
  rows: Array<Record<string, ReactNode>>;
  emptyMessage?: string;
};

export function Table({ columns, rows, emptyMessage = "No rows." }: TableProps) {
  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 dark:border-white/5">
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-slate-50 transition-colors hover:bg-slate-50/50 dark:border-white/[0.03] dark:hover:bg-white/[0.02]">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 align-top">
                  {row[column.key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td className="px-4 py-8 text-center text-sm text-slate-400" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </Card>
  );
}
