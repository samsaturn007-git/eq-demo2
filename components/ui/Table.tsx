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
        <thead className="bg-slate-100/80 text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.08em]">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-slate-100/90 dark:border-slate-700/70">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 align-top">
                  {row[column.key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td className="px-4 py-6 text-slate-500" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </Card>
  );
}
