import { PreviewNav } from "@/components/preview/preview-nav";

export default function PreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="container-wrapper px-6">
        <div className="flex h-12 items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Vandor UI components in realistic layouts
          </p>
          <PreviewNav />
        </div>
      </div>
      {children}
    </div>
  );
}
