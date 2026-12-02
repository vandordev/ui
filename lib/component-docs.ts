import { z } from "zod";

import {
  accordionProps,
  getAccordionCode,
  getAccordionDefaults,
} from "@/lib/accordion-playground";
import { appShellProps } from "@/lib/app-shell-props";
import {
  autocompleteProps,
  getAutocompleteCode,
  getAutocompleteDefaults,
} from "@/lib/autocomplete-playground";
import {
  badgeProps,
  getBadgeCode,
  getBadgeDefaults,
} from "@/lib/badge-playground";
import {
  blobatarProps,
  getBlobatarCode,
  getBlobatarDefaults,
} from "@/lib/blobatar-playground";
import {
  boringAvatarProps,
  getBoringAvatarCode,
  getBoringAvatarDefaults,
} from "@/lib/boring-avatar-playground";
import {
  buttonProps,
  getButtonCode,
  getButtonDefaults,
} from "@/lib/button-playground";
import {
  chartProps,
  getChartCode,
  getChartDefaults,
} from "@/lib/chart-playground";
import {
  checkboxProps,
  getCheckboxCode,
  getCheckboxDefaults,
} from "@/lib/checkbox-playground";
import {
  collectionProps,
  getCollectionCode,
  getCollectionDefaults,
} from "@/lib/collection-playground";
import {
  commandPaletteProps,
  getCommandPaletteCode,
  getCommandPaletteDefaults,
} from "@/lib/command-palette-playground";
import {
  copyableIdProps,
  getCopyableIdCode,
  getCopyableIdDefaults,
} from "@/lib/copyable-id-playground";
import {
  dataGridProps,
  getDataGridCode,
  getDataGridDefaults,
} from "@/lib/data-grid-playground";
import {
  dateTimeProps,
  getDateTimeCode,
  getDateTimeDefaults,
} from "@/lib/date-time-playground";
import {
  dialogProps,
  getDialogCode,
  getDialogDefaults,
} from "@/lib/dialog-playground";
import {
  displayHeadingProps,
  getDisplayHeadingCode,
  getDisplayHeadingDefaults,
} from "@/lib/display-heading-playground";
import {
  dotMatrixProps,
  getDotMatrixCode,
  getDotMatrixDefaults,
} from "@/lib/dot-matrix-playground";
import {
  drawerProps,
  getDrawerCode,
  getDrawerDefaults,
} from "@/lib/drawer-playground";
import {
  dropdownProps,
  getDropdownCode,
  getDropdownDefaults,
} from "@/lib/dropdown-playground";
import {
  emptyProps,
  getEmptyCode,
  getEmptyDefaults,
} from "@/lib/empty-playground";
import {
  errorStateProps,
  getErrorStateCode,
  getErrorStateDefaults,
} from "@/lib/error-state-playground";
import {
  filterBarProps,
  getFilterBarCode,
  getFilterBarDefaults,
} from "@/lib/filter-bar-playground";
import {
  fluidMeshProps,
  getFluidMeshCode,
  getFluidMeshDefaults,
} from "@/lib/fluid-mesh-playground";
import {
  frameProps,
  getFrameCode,
  getFrameDefaults,
} from "@/lib/frame-playground";
import {
  inputComponentProps,
  inputPlaygroundCode,
} from "@/lib/input-component-props";
import {
  jsonViewProps,
  getJsonViewCode,
  getJsonViewDefaults,
} from "@/lib/json-view-playground";
import {
  getLoadingCode,
  getLoadingDefaults,
  loadingProps,
} from "@/lib/loading-playground";
import {
  moneyProps,
  getMoneyCode,
  getMoneyDefaults,
} from "@/lib/money-playground";
import {
  getPageContainerCode,
  getPageContainerDefaults,
  pageContainerProps,
} from "@/lib/page-container-playground";
import {
  getPageHeaderCode,
  getPageHeaderDefaults,
  pageHeaderProps,
} from "@/lib/page-header-playground";
import type { PropDefinition } from "@/lib/playground";
import {
  getPopoverCode,
  getPopoverDefaults,
  popoverProps,
} from "@/lib/popover-playground";
import {
  qrCodeProps,
  getQrCodeCode,
  getQrCodeDefaults,
} from "@/lib/qr-code-playground";
import {
  radioGroupProps,
  getRadioGroupCode,
  getRadioGroupDefaults,
} from "@/lib/radio-group-playground";
import {
  getSelectCode,
  getSelectDefaults,
  selectProps,
} from "@/lib/select-playground";
import {
  getSimplexTopoCode,
  getSimplexTopoDefaults,
  simplexTopoProps,
} from "@/lib/simplex-topo-playground";
import {
  getStatsCardCode,
  getStatsCardDefaults,
  statsCardProps,
} from "@/lib/stats-card-playground";
import {
  switchProps,
  getSwitchCode,
  getSwitchDefaults,
} from "@/lib/switch-playground";
import {
  tableProps,
  getTableCode,
  getTableDefaults,
} from "@/lib/table-playground";
import { tabsProps, getTabsCode, getTabsDefaults } from "@/lib/tabs-playground";
import {
  getToastCode,
  getToastDefaults,
  toastApiProps,
} from "@/lib/toast-playground";
import {
  getTooltipCode,
  getTooltipDefaults,
  tooltipProps,
} from "@/lib/tooltip-playground";
import {
  wobbleCardProps,
  getWobbleCardCode,
  getWobbleCardDefaults,
} from "@/lib/wobble-card-playground";
import registry from "@/registry.json";

interface ComponentDocDefinition {
  playground?: { code: string };
  props?: Record<string, PropDefinition>;
  nativePropsDescription?: string;
}

export const componentDocDefinitions: Record<string, ComponentDocDefinition> = {
  "app-shell": {
    nativePropsDescription:
      "AppShell uses a deliberately restricted props API; it does not forward arbitrary native attributes, refs or event handlers. Rendered slots and renderControl own their elements and native props. Navigation items with href use links unless disabled; without href they use buttons.",
    props: appShellProps,
  },
  autocomplete: {
    nativePropsDescription:
      "Autocomplete owns its managed value/query/form state. inputProps forwards input attributes, handlers, ARIA descriptions and ref except managed state, form, disabled/readOnly/required, type and size. contentProps forwards popup attributes and listed positioning/collision options, excluding children/render. Compound parts use the same root contract; chips require multiple.",
    playground: { code: getAutocompleteCode(getAutocompleteDefaults()) },
    props: autocompleteProps,
  },
  "data-grid": {
    nativePropsDescription:
      "Root/Viewport/Table/Column/Row/Cell forward their corresponding native element attributes, refs and handlers. Search forwards InputSearch props except controlled value/defaultValue. Filter is a typed render binding, not a DOM element. ColumnVisibility has no native-prop API; Pagination/SelectionBar/Toolbar forward div props. Apply/Reset forward Button props.",
    playground: { code: getDataGridCode(getDataGridDefaults()) },
    props: dataGridProps,
  },
  "date-time": {
    nativePropsDescription:
      "DateTime forwards native time element attributes and refs, excluding children and dateTime. Inputs are strict timezone-qualified instants or epoch milliseconds.",
    playground: { code: getDateTimeCode(getDateTimeDefaults()) },
    props: dateTimeProps,
  },
  ...Object.fromEntries(
    Object.entries(inputComponentProps).map(([name, props]) => [
      name,
      { playground: { code: inputPlaygroundCode[name] }, props },
    ])
  ),
  accordion: {
    playground: { code: getAccordionCode(getAccordionDefaults()) },
    props: accordionProps,
  },
  badge: {
    nativePropsDescription:
      "Badge forwards native span attributes, handlers and React 19 refs through Base UI useRender. Use render for links or other elements; Badge does not add button semantics, disabled behavior, or an automatic live region.",
    playground: { code: getBadgeCode(getBadgeDefaults()) },
    props: badgeProps,
  },
  blobatar: {
    playground: { code: getBlobatarCode(getBlobatarDefaults()) },
    props: blobatarProps,
  },
  "boring-avatar": {
    nativePropsDescription:
      "Native span attributes, handlers, style, and React 19 refs target the outer span. Children and Base UI render composition are not exposed.",
    playground: { code: getBoringAvatarCode(getBoringAvatarDefaults()) },
    props: boringAvatarProps,
  },
  button: {
    playground: {
      code: getButtonCode(getButtonDefaults()),
    },
    props: buttonProps,
  },
  chart: {
    playground: { code: getChartCode(getChartDefaults()) },
    props: chartProps,
  },
  checkbox: {
    playground: { code: getCheckboxCode(getCheckboxDefaults()) },
    props: checkboxProps,
  },
  collection: {
    playground: { code: getCollectionCode(getCollectionDefaults()) },
    props: collectionProps,
  },
  "command-palette": {
    playground: { code: getCommandPaletteCode(getCommandPaletteDefaults()) },
    props: commandPaletteProps,
  },
  "copyable-id": {
    playground: { code: getCopyableIdCode(getCopyableIdDefaults()) },
    props: copyableIdProps,
  },
  "date-picker": {
    nativePropsDescription:
      "DatePicker uses a restricted props API and does not forward arbitrary native attributes, refs or event handlers. id labels the trigger; className styles the trigger. Native form name, required and input submission are not supported.",
    playground: { code: inputPlaygroundCode["date-picker"] },
    props: inputComponentProps["date-picker"],
  },
  "date-range-picker": {
    nativePropsDescription:
      "DateRangePicker uses a restricted props API and does not forward arbitrary native attributes, refs or event handlers. id labels the trigger; className styles the trigger. Native form name, required and input submission are not supported.",
    playground: { code: inputPlaygroundCode["date-range-picker"] },
    props: inputComponentProps["date-range-picker"],
  },
  "date-time-picker": {
    nativePropsDescription:
      "DateTimePicker uses a restricted props API and does not forward arbitrary native attributes, refs or event handlers. id labels the trigger; className styles the trigger; timeLabel names the time field. Native form name, required and input submission are not supported.",
    playground: { code: inputPlaygroundCode["date-time-picker"] },
    props: inputComponentProps["date-time-picker"],
  },
  "date-time-range-picker": {
    nativePropsDescription:
      "DateTimeRangePicker uses a restricted props API and does not forward arbitrary native attributes, refs or event handlers. id labels the trigger; className styles the trigger; startTimeLabel and endTimeLabel name the time fields. Native form name, required and input submission are not supported.",
    playground: { code: inputPlaygroundCode["date-time-range-picker"] },
    props: inputComponentProps["date-time-range-picker"],
  },
  dialog: {
    playground: { code: getDialogCode(getDialogDefaults()) },
    props: dialogProps,
  },
  "display-heading": {
    playground: { code: getDisplayHeadingCode(getDisplayHeadingDefaults()) },
    props: displayHeadingProps,
  },
  "dot-matrix": {
    nativePropsDescription:
      "DotMatrix forwards native div attributes, handlers, and React 19 refs to its outer container. The WebGL canvas is decorative (aria-hidden) and ignores pointer hit-testing. Headline in the playground configures demo children, not a component prop.",
    playground: { code: getDotMatrixCode(getDotMatrixDefaults()) },
    props: dotMatrixProps,
  },
  drawer: {
    playground: { code: getDrawerCode(getDrawerDefaults()) },
    props: drawerProps,
  },
  dropdown: {
    playground: { code: getDropdownCode(getDropdownDefaults()) },
    props: dropdownProps,
  },
  empty: {
    playground: { code: getEmptyCode(getEmptyDefaults()) },
    props: emptyProps,
  },
  "error-state": {
    playground: { code: getErrorStateCode(getErrorStateDefaults()) },
    props: errorStateProps,
  },
  "filter-bar": {
    playground: { code: getFilterBarCode(getFilterBarDefaults()) },
    props: filterBarProps,
  },
  "fluid-mesh": {
    nativePropsDescription:
      "FluidMesh forwards native div attributes, handlers, and React 19 refs to its outer container. The WebGL canvas is decorative (aria-hidden) and ignores pointer hit-testing. Headline in the playground configures demo children, not a component prop.",
    playground: { code: getFluidMeshCode(getFluidMeshDefaults()) },
    props: fluidMeshProps,
  },
  frame: {
    nativePropsDescription:
      "Frame and FramePanel forward native div attributes, handlers and React 19 refs. FrameHeader uses header, FrameTitle h3, FrameDescription p and FrameFooter footer. Title and description playground controls configure children, not root props. No implicit ARIA relationships or interactive behavior are added.",
    playground: { code: getFrameCode(getFrameDefaults()) },
    props: frameProps,
  },
  "json-view": {
    playground: { code: getJsonViewCode(getJsonViewDefaults()) },
    props: jsonViewProps,
  },
  loading: {
    playground: { code: getLoadingCode(getLoadingDefaults()) },
    props: loadingProps,
  },
  money: {
    playground: { code: getMoneyCode(getMoneyDefaults()) },
    props: moneyProps,
  },
  "page-container": {
    playground: { code: getPageContainerCode(getPageContainerDefaults()) },
    props: pageContainerProps,
  },
  "page-header": {
    nativePropsDescription:
      "PageHeader forwards native header attributes, handlers, and React 19 refs except children and title. Use its named slots; title sets the h1 text, not the native tooltip attribute.",
    playground: { code: getPageHeaderCode(getPageHeaderDefaults()) },
    props: pageHeaderProps,
  },
  popover: {
    playground: { code: getPopoverCode(getPopoverDefaults()) },
    props: popoverProps,
  },
  "qr-code": {
    playground: { code: getQrCodeCode(getQrCodeDefaults()) },
    props: qrCodeProps,
  },
  "radio-group": {
    playground: { code: getRadioGroupCode(getRadioGroupDefaults()) },
    props: radioGroupProps,
  },
  select: {
    playground: { code: getSelectCode(getSelectDefaults()) },
    props: selectProps,
  },
  "simplex-topo": {
    nativePropsDescription:
      "SimplexTopo forwards native div attributes, handlers, and React 19 refs to its outer container. The WebGL canvas is decorative (aria-hidden) and ignores pointer hit-testing. Headline in the playground configures demo children, not a component prop.",
    playground: { code: getSimplexTopoCode(getSimplexTopoDefaults()) },
    props: simplexTopoProps,
  },
  "stats-card": {
    nativePropsDescription:
      "StatsCard supports only ariaLabel, items, and className. It does not forward native attributes, refs, or event handlers.",
    playground: { code: getStatsCardCode(getStatsCardDefaults()) },
    props: statsCardProps,
  },
  switch: {
    nativePropsDescription:
      "Switch forwards Base UI Root props, handlers, state-aware className/style and React 19 refs. Children are reserved for the thumb. The default root is a span with switch semantics and a native input; use an enclosing label or Base UI Field.",
    playground: { code: getSwitchCode(getSwitchDefaults()) },
    props: switchProps,
  },
  table: {
    playground: { code: getTableCode(getTableDefaults()) },
    props: tableProps,
  },
  tabs: {
    nativePropsDescription:
      "Tabs forwards native div attributes/ref to the panel root, or nav attributes/ref to the navigation root, except children. aria-label/aria-labelledby labels the tablist in panel mode and the nav in link mode. Root state/layout, generated children and navigation semantics are managed internally; link elements must forward DOM props and refs to their anchor.",
    playground: { code: getTabsCode(getTabsDefaults()) },
    props: tabsProps,
  },
  toast: {
    playground: { code: getToastCode(getToastDefaults()) },
    props: toastApiProps,
  },
  tooltip: {
    nativePropsDescription:
      "Tooltip and TooltipProvider inherit Base UI root/provider props and do not render DOM nodes. TooltipTrigger inherits Base UI Trigger props. TooltipContent forwards Popup props and only the listed Positioner options, retaining custom render elements, refs, and event handlers. TooltipTrigger.disabled disables the tooltip, not the button action.",
    playground: { code: getTooltipCode(getTooltipDefaults()) },
    props: tooltipProps,
  },
  "wobble-card": {
    playground: { code: getWobbleCardCode(getWobbleCardDefaults()) },
    props: wobbleCardProps,
  },
};

export const componentFrontmatterSchema = z.object({
  component: z
    .string()
    .refine(
      (name) => registry.items.some((item) => item.name === name),
      "Unknown registry component"
    )
    .optional(),
  credits: z
    .array(
      z.object({
        contribution: z.string().min(1),
        name: z.string().min(1),
        url: z
          .url()
          .refine(
            (url) => /^https?:\/\//.test(url),
            "Credit URLs must use http or https"
          ),
      })
    )
    .optional(),
});

export type ComponentDocFrontmatter = z.infer<
  typeof componentFrontmatterSchema
>;

// A small structural subset of MDAST, including MDX elements. No parser-specific runtime dependency.
export interface DocumentationNode {
  type: string;
  children?: DocumentationNode[];
  value?: string;
  depth?: number;
  lang?: string;
  url?: string;
  name?: string;
  attributes?: { type: "mdxJsxAttribute"; name: string; value: string }[];
}

const text = (value: string): DocumentationNode => ({ type: "text", value });
const paragraph = (value: string): DocumentationNode => ({
  children: [text(value)],
  type: "paragraph",
});
const heading = (value: string): DocumentationNode => ({
  children: [text(value)],
  depth: 2,
  type: "heading",
});
const code = (value: string, lang: string): DocumentationNode => ({
  lang,
  type: "code",
  value,
});
const section = (
  component: string,
  kind: string,
  children: DocumentationNode[]
): DocumentationNode => ({
  attributes: [
    { name: "component", type: "mdxJsxAttribute", value: component },
    { name: "section", type: "mdxJsxAttribute", value: kind },
  ],
  children,
  name: "ComponentDocumentation",
  type: "mdxJsxFlowElement",
});

const manualInstallationNotes = (item: (typeof registry.items)[number]) => {
  if (item.registryDependencies?.length || item.files.length > 1) {
    return [
      paragraph(
        "Copying the Source block alone is insufficient. Use the CLI installation above to include all registry dependencies and supporting files; the npm command alone does not install them."
      ),
      ...(item.registryDependencies?.length
        ? [
            paragraph(
              `Required registry dependencies: ${item.registryDependencies.join(", ")}.`
            ),
          ]
        : []),
      paragraph(
        `Required source and supporting files: ${item.files.map((file) => file.path).join(", ")}.`
      ),
    ];
  }
  return [];
};

export const buildComponentDocSections = (
  metadata: ComponentDocFrontmatter,
  source: string | null
): { before: DocumentationNode[]; after: DocumentationNode[] } => {
  const before: DocumentationNode[] = [];
  const after: DocumentationNode[] = [];
  if (!metadata.component) {
    return { after, before };
  }
  const name = metadata.component;
  const item = registry.items.find((entry) => entry.name === name);
  if (!item) {
    throw new Error(`Unknown registry component: ${name}`);
  }
  const definition = componentDocDefinitions[name];

  if (definition?.playground) {
    before.push(
      heading("Playground"),
      section(name, "playground", [code(definition.playground.code, "tsx")])
    );
  }
  before.push(
    heading("Installation"),
    paragraph(
      "Initialize shadcn in your React project, then install this component from the Vandor UI registry:"
    ),
    code(
      /^(autocomplete(-query|-schema|-stories)?|data-grid(-query|-schema|-stories)?|date-time(-stories)?|loading)$/.test(
        name
      )
        ? `# From the Vandor UI checkout, after initializing shadcn in the consumer:\npnpm registry:build\nnode scripts/install-component-family.cjs ${name} /absolute/path/to/consumer`
        : `npx shadcn@latest add ${registry.homepage}/r/${name}.json`,
      "bash"
    )
  );
  const [firstFile] = item.files;
  const target =
    firstFile && "target" in firstFile ? firstFile.target : undefined;
  if (target) {
    before.push(
      paragraph(
        `The default installation target is ${target}. Review the CLI's overwrite prompt before replacing local customizations.`
      )
    );
  }
  if (item.dependencies?.length) {
    before.push(
      heading("Dependencies"),
      paragraph(
        "Installed automatically by the registry CLI. For manual setup:"
      ),
      section(name, "dependencies", [
        code(`npm install ${item.dependencies.join(" ")}`, "bash"),
      ])
    );
  }
  before.push(...manualInstallationNotes(item));
  if (definition?.props) {
    const cell = (value: string): DocumentationNode => ({
      children: [text(value)],
      type: "tableCell",
    });
    const row = (values: string[]): DocumentationNode => ({
      children: values.map(cell),
      type: "tableRow",
    });
    const table: DocumentationNode = {
      children: [
        row(["Prop", "Type", "Default", "Description"]),
        ...Object.entries(definition.props).map(([prop, value]) =>
          row([prop, value.type, value.defaultValue, value.description])
        ),
      ],
      type: "table",
    };
    after.push(
      heading("Props"),
      section(name, "props", [table]),
      paragraph(
        definition.nativePropsDescription ??
          "The reference lists component-specific props and selected native props, not the complete React API. Other native attributes are forwarded to the rendered element."
      )
    );
  }
  if (source) {
    after.push(
      heading("Source"),
      section(name, "source", [code(source, "tsx")])
    );
  }
  if (metadata.credits?.length) {
    after.push(heading("Credits"), {
      children: metadata.credits.map((credit) => ({
        children: [
          {
            children: [
              { children: [text(credit.name)], type: "link", url: credit.url },
              text(`: ${credit.contribution}`),
            ],
            type: "paragraph",
          },
        ],
        type: "listItem",
      })),
      type: "list",
    });
  }
  return { after, before };
};
