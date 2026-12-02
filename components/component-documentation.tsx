import type { ReactNode } from "react";

import { AccordionPlayground } from "@/components/accordion-playground";
import { AutocompletePlayground } from "@/components/autocomplete-playground";
import { BadgePlayground } from "@/components/badge-playground";
import { BlobatarPlayground } from "@/components/blobatar-playground";
import { BoringAvatarPlayground } from "@/components/boring-avatar-playground";
import { ButtonPlayground } from "@/components/button-playground";
import { ChartPlayground } from "@/components/chart-playground";
import { CheckboxPlayground } from "@/components/checkbox-playground";
import { CodeCollapsibleWrapper } from "@/components/code-collapsible-wrapper";
import { CollectionPlayground } from "@/components/collection-playground";
import { CommandPalettePlayground } from "@/components/command-palette-playground";
import { ComponentDependencies } from "@/components/component-dependencies";
import { CopyableIdPlayground } from "@/components/copyable-id-playground";
import { DataGridPlayground } from "@/components/data-grid-playground";
import { DateTimePlayground } from "@/components/date-time-playground";
import { DialogPlayground } from "@/components/dialog-playground";
import { DisplayHeadingPlayground } from "@/components/display-heading-playground";
import { DotMatrixPlayground } from "@/components/dot-matrix-playground";
import { DrawerPlayground } from "@/components/drawer-playground";
import { DropdownPlayground } from "@/components/dropdown-playground";
import { EmptyPlayground } from "@/components/empty-playground";
import { ErrorStatePlayground } from "@/components/error-state-playground";
import { FilterBarPlayground } from "@/components/filter-bar-playground";
import { FluidMeshPlayground } from "@/components/fluid-mesh-playground";
import { FramePlayground } from "@/components/frame-playground";
import { InputFamilyPlayground } from "@/components/input-family-playground";
import { JsonViewPlayground } from "@/components/json-view-playground";
import { LoadingPlayground } from "@/components/loading-playground";
import { MoneyPlayground } from "@/components/money-playground";
import { PageContainerPlayground } from "@/components/page-container-playground";
import { PageHeaderPlayground } from "@/components/page-header-playground";
import { PopoverPlayground } from "@/components/popover-playground";
import { PropsReference } from "@/components/props-reference";
import { QrCodePlayground } from "@/components/qr-code-playground";
import { RadioGroupPlayground } from "@/components/radio-group-playground";
import { SelectPlayground } from "@/components/select-playground";
import { SimplexTopoPlayground } from "@/components/simplex-topo-playground";
import { StatsCardPlayground } from "@/components/stats-card-playground";
import { SwitchPlayground } from "@/components/switch-playground";
import { TablePlayground } from "@/components/table-playground";
import { TabsPlayground } from "@/components/tabs-playground";
import { ToastPlayground } from "@/components/toast-playground";
import { TooltipPlayground } from "@/components/tooltip-playground";
import { WobbleCardPlayground } from "@/components/wobble-card-playground";
import { componentDocDefinitions } from "@/lib/component-docs";

const playgrounds: Record<string, () => ReactNode> = {
  accordion: AccordionPlayground,
  autocomplete: AutocompletePlayground,
  badge: BadgePlayground,
  blobatar: BlobatarPlayground,
  "boring-avatar": BoringAvatarPlayground,
  button: ButtonPlayground,
  calendar: () => <InputFamilyPlayground component="calendar" />,
  chart: ChartPlayground,
  checkbox: CheckboxPlayground,
  collection: CollectionPlayground,
  "command-palette": CommandPalettePlayground,
  "copyable-id": CopyableIdPlayground,
  "data-grid": DataGridPlayground,
  "date-picker": () => <InputFamilyPlayground component="date-picker" />,
  "date-range-picker": () => (
    <InputFamilyPlayground component="date-range-picker" />
  ),
  "date-time": DateTimePlayground,
  "date-time-picker": () => (
    <InputFamilyPlayground component="date-time-picker" />
  ),
  "date-time-range-picker": () => (
    <InputFamilyPlayground component="date-time-range-picker" />
  ),
  dialog: DialogPlayground,
  "display-heading": DisplayHeadingPlayground,
  "dot-matrix": DotMatrixPlayground,
  drawer: DrawerPlayground,
  dropdown: DropdownPlayground,
  empty: EmptyPlayground,
  "error-state": ErrorStatePlayground,
  "filter-bar": FilterBarPlayground,
  "fluid-mesh": FluidMeshPlayground,
  frame: FramePlayground,
  input: () => <InputFamilyPlayground component="input" />,
  "input-amount": () => <InputFamilyPlayground component="input-amount" />,
  "input-group": () => <InputFamilyPlayground component="input-group" />,
  "input-otp": () => <InputFamilyPlayground component="input-otp" />,
  "input-password": () => <InputFamilyPlayground component="input-password" />,
  "input-phone": () => <InputFamilyPlayground component="input-phone" />,
  "input-search": () => <InputFamilyPlayground component="input-search" />,
  "input-secret": () => <InputFamilyPlayground component="input-secret" />,
  "json-view": JsonViewPlayground,
  loading: LoadingPlayground,
  money: MoneyPlayground,
  "page-container": PageContainerPlayground,
  "page-header": PageHeaderPlayground,
  popover: PopoverPlayground,
  "qr-code": QrCodePlayground,
  "radio-group": RadioGroupPlayground,
  select: SelectPlayground,
  "simplex-topo": SimplexTopoPlayground,
  "stats-card": StatsCardPlayground,
  switch: SwitchPlayground,
  table: TablePlayground,
  tabs: TabsPlayground,
  textarea: () => <InputFamilyPlayground component="textarea" />,
  toast: ToastPlayground,
  tooltip: TooltipPlayground,
  "wobble-card": WobbleCardPlayground,
};

export const ComponentDocumentation = ({
  component,
  section,
  children,
}: {
  component: string;
  section: string;
  children?: ReactNode;
}) => {
  if (section === "playground") {
    const Playground = playgrounds[component];
    return Playground ? <Playground /> : children;
  }
  if (section === "dependencies") {
    return <ComponentDependencies name={component} />;
  }
  if (section === "props") {
    const definitions = componentDocDefinitions[component]?.props;
    return definitions ? (
      <PropsReference definitions={definitions} />
    ) : (
      children
    );
  }
  if (section === "source") {
    return <CodeCollapsibleWrapper>{children}</CodeCollapsibleWrapper>;
  }
  return children;
};
