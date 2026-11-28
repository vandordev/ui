import { DisplayHeading } from "@/registry/new-york/display-heading";

export const DisplayHeadingDemo = () => (
  <div className="flex max-w-md flex-col gap-2">
    <DisplayHeading>Sign in to your workspace</DisplayHeading>
    <p className="text-sm text-muted-foreground">
      Use the email address your team invited.
    </p>
  </div>
);
