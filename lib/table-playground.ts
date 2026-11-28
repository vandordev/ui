import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";

export const tableRows = [
  { amount: "$250.00", id: "INV-001", method: "Credit card", status: "Paid" },
  {
    amount: "$150.00",
    id: "INV-002",
    method: "Bank transfer",
    status: "Pending",
  },
  { amount: "$350.00", id: "INV-003", method: "QRIS", status: "Unpaid" },
  { amount: "$450.00", id: "INV-004", method: "Credit card", status: "Paid" },
  { amount: "$550.00", id: "INV-005", method: "Bank transfer", status: "Paid" },
] as const;

export const getTableTotal = (count: number) =>
  `$${tableRows
    .slice(0, count)
    .reduce((sum, row) => sum + Number(row.amount.slice(1)), 0)
    .toFixed(2)}`;

export const tableProps = {
  caption: {
    control: {
      initialValue: true as boolean,
      kind: "boolean",
      label: "Caption",
    },
    defaultValue: "Demo",
    description:
      "TableCaption: names the table for assistive technology. Prefer a caption (or aria-label) over an unlabeled table.",
    type: "ReactNode (composition)",
  },
  className: {
    defaultValue: "Not set",
    description:
      "Every part: classes merged with the defaults. All parts forward native element props and refs.",
    type: "string",
  },
  footer: {
    control: {
      initialValue: true as boolean,
      kind: "boolean",
      label: "Footer",
    },
    defaultValue: "Demo",
    description: "TableFooter: totals or summaries in a tfoot.",
    type: "ReactNode (composition)",
  },
  rows: {
    control: {
      initialValue: 3,
      kind: "range",
      label: "Rows",
      max: 5,
      min: 1,
      step: 1,
    },
    defaultValue: "Demo",
    description: "Demo data only. Table renders whatever rows you compose.",
    type: "demo",
  },
  scope: {
    defaultValue: '"col"',
    description:
      'TableHead: header cell scope. Use scope="row" for row headers in the body.',
    type: '"col" | "row" | "colgroup" | "rowgroup"',
  },
} satisfies Record<string, PropDefinition>;

export const getTableDefaults = () => getPlaygroundDefaults(tableProps);
export type TablePlaygroundValues = ReturnType<typeof getTableDefaults>;

export const getTableCode = (values: TablePlaygroundValues) => {
  const rows = tableRows
    .slice(0, values.rows)
    .map(
      (row) =>
        `        <TableRow>\n          <TableCell className="font-medium">${row.id}</TableCell>\n          <TableCell>${row.status}</TableCell>\n          <TableCell>${row.method}</TableCell>\n          <TableCell className="text-right">${row.amount}</TableCell>\n        </TableRow>`
    )
    .join("\n");
  const caption = values.caption
    ? `\n      <TableCaption>Recent invoices</TableCaption>`
    : "";
  const footer = values.footer
    ? `\n      <TableFooter>\n        <TableRow>\n          <TableCell colSpan={3}>Total</TableCell>\n          <TableCell className="text-right">${getTableTotal(values.rows)}</TableCell>\n        </TableRow>\n      </TableFooter>`
    : "";
  const imports = [
    "Table",
    "TableBody",
    values.caption ? "TableCaption" : "",
    "TableCell",
    values.footer ? "TableFooter" : "",
    "TableHead",
    "TableHeader",
    "TableRow",
  ]
    .filter(Boolean)
    .join(",\n  ");
  return `import {
  ${imports},
} from "@/components/ui/table";

export const TableDemo = () => (
  <div className="overflow-x-auto">
    <Table>${caption}
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
${rows}
      </TableBody>${footer}
    </Table>
  </div>
);`;
};
