import { cn } from "cn";
import type { ComponentProps } from "react";

/** Semantic table primitives; consumers own data, links and overflow containers. */
export const Table = ({ className, ...props }: ComponentProps<"table">) => (
  <table
    data-slot="table"
    className={cn("w-full text-left text-sm", className)}
    {...props}
  />
);
export const TableCaption = ({
  className,
  ...props
}: ComponentProps<"caption">) => (
  <caption
    data-slot="table-caption"
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
);
export const TableHeader = ({
  className,
  ...props
}: ComponentProps<"thead">) => (
  <thead
    data-slot="table-header"
    className={cn("border-b border-border text-muted-foreground", className)}
    {...props}
  />
);
export const TableBody = (props: ComponentProps<"tbody">) => (
  <tbody data-slot="table-body" {...props} />
);
export const TableFooter = ({
  className,
  ...props
}: ComponentProps<"tfoot">) => (
  <tfoot
    data-slot="table-footer"
    className={cn("border-t border-border font-medium", className)}
    {...props}
  />
);
export const TableRow = ({ className, ...props }: ComponentProps<"tr">) => (
  <tr
    data-slot="table-row"
    className={cn("border-b border-border last:border-0", className)}
    {...props}
  />
);
export const TableHead = ({
  className,
  scope = "col",
  ...props
}: ComponentProps<"th">) => (
  <th
    data-slot="table-head"
    scope={scope}
    className={cn("p-4", className)}
    {...props}
  />
);
export const TableCell = ({ className, ...props }: ComponentProps<"td">) => (
  <td data-slot="table-cell" className={cn("p-4", className)} {...props} />
);
