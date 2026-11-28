import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/new-york/table";

const invoices = [
  { amount: "$250.00", id: "INV-001", status: "Paid" },
  { amount: "$150.00", id: "INV-002", status: "Pending" },
  { amount: "$350.00", id: "INV-003", status: "Unpaid" },
];

export const TableDemo = () => (
  <div className="w-full overflow-x-auto rounded-xl border border-border">
    <Table>
      <TableCaption className="sr-only">Recent invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableHead scope="row" className="font-medium text-foreground">
              {invoice.id}
            </TableHead>
            <TableCell>{invoice.status}</TableCell>
            <TableCell className="text-right tabular-nums">
              {invoice.amount}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);
