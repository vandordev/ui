import { CopyableId } from "@/registry/new-york/copyable-id";

export const CopyableIdDemo = () => (
  <div className="flex flex-col gap-2 text-sm">
    <CopyableId value="org_01HZX9" label="organization ID" />
    <CopyableId
      value="pay_01HZX9KQ3M7V2T8R4N6P"
      label="payment ID"
      truncate="middle"
    />
    <CopyableId value="1234567890" display="•••• 7890" label="account number" />
  </div>
);
