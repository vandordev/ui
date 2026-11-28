import { JsonView } from "@/registry/new-york/json-view";

const payload = {
  data: {
    amount: 125_000,
    currency: "IDR",
    customer: { email: "ada@example.com", name: "Ada Lovelace" },
    id: "pay_01HZX9",
    metadata: { orderId: "ord_2041", source: "checkout" },
    status: "paid",
  },
  id: "evt_01HZXA",
  type: "payment.succeeded",
};

export const JsonViewDemo = () => (
  <JsonView
    className="w-full max-w-md"
    value={payload}
    label="Webhook payload"
    maxHeight={160}
  />
);
