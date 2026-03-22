"use client";

import { useState, useMemo } from "react";

type SortDir = "asc" | "desc";

interface Column<T> {
  key: string;
  label: string;
  align?: "left" | "right";
  render: (row: T, i: number) => React.ReactNode;
  sortValue?: (row: T) => number | string;
}

interface SortableTableProps<T> {
  data: T[];
  columns: Column<T>[];
  defaultSortKey?: string;
  defaultSortDir?: SortDir;
}

export function SortableTable<T>({ data, columns, defaultSortKey, defaultSortDir = "desc" }: SortableTableProps<T>) {
  const [sortKey, setSortKey] = useState(defaultSortKey || columns[0]?.key || "");
  const [sortDir, setSortDir] = useState<SortDir>(defaultSortDir);

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return data;
    return [...data].sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      if (typeof av === "string" && typeof bv === "string")
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      return sortDir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
  }, [data, columns, sortKey, sortDir]);

  const handleSort = (key: string) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  return (
    <div className="overflow-x-auto rounded-xl bg-[#141414]">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-[#1C1B1B]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-5 py-4 text-xs font-medium uppercase tracking-wider cursor-pointer select-none transition-colors duration-200 ${
                  col.align === "right" ? "text-right" : "text-left"
                } ${sortKey === col.key ? "text-[#FAFAFA]" : "text-surface-400 hover:text-[#FAFAFA]"}`}
                onClick={() => col.sortValue && handleSort(col.key)}
              >
                {col.label}
                {col.sortValue && (
                  sortKey === col.key
                    ? <span className="ml-1 text-[#1D9E75]">{sortDir === "asc" ? "↑" : "↓"}</span>
                    : <span className="ml-1 text-[#333]">↕</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr key={i} className={`transition-colors duration-150 hover:bg-[#1C1B1B] ${i % 2 === 0 ? "" : "bg-[#111]"}`}>
              {columns.map((col) => (
                <td key={col.key} className={`px-5 py-3 ${col.align === "right" ? "text-right" : ""}`}>
                  {col.render(row, i)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
