"use client";

import { ComponentPlayground } from "@/components/component-playground";
import {
  getTableCode,
  getTableDefaults,
  getTableTotal,
  tableProps,
  tableRows,
} from "@/lib/table-playground";
import type { TablePlaygroundValues } from "@/lib/table-playground";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/new-york/table";

export const TablePreview = ({ values }: { values: TablePlaygroundValues }) => (
  <div className="w-full overflow-x-auto">
    <Table>
      {values.caption && <TableCaption>Recent invoices</TableCaption>}
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tableRows.slice(0, values.rows).map((row) => (
          <TableRow key={row.id}>
            <TableCell className="font-medium">{row.id}</TableCell>
            <TableCell>{row.status}</TableCell>
            <TableCell>{row.method}</TableCell>
            <TableCell className="text-right">{row.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      {values.footer && (
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total</TableCell>
            <TableCell className="text-right">
              {getTableTotal(values.rows)}
            </TableCell>
          </TableRow>
        </TableFooter>
      )}
    </Table>
  </div>
);

export const TablePlayground = () => (
  <ComponentPlayground
    title="Table"
    definitions={tableProps}
    initialValues={getTableDefaults()}
    getCode={getTableCode}
    renderPreview={(values) => <TablePreview values={values} />}
  />
);
