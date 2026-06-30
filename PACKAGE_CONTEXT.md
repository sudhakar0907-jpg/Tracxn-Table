# GridTableV2 Component — Export Package

This package contains the full source of the `GridTableV2` component from the `@tracxn/ui-components-generic` library, along with all the internal components it depends on.

## Directory Structure

```
GridTableV2-export/
├── constant.js                        # Shared constants (EMPTY_OBJECT, EMPTY_ARRAY, etc.)
├── components/
│   └── ReactLazyImport.jsx            # HOC factory for lazy-loading components
├── hooks/
│   └── useStateWithCallback.js        # State hook with post-update callback
├── js/
│   ├── GridTableV2/                   # ★ THE MAIN COMPONENT ★
│   │   ├── GridTable.jsx              # Root entry point (default export)
│   │   ├── Demo.jsx                   # Usage demo
│   │   ├── Readme.md                  # Component-level docs
│   │   ├── Components/
│   │   │   ├── ColumnPresets/         # Column visibility/order preset panel
│   │   │   ├── Columns/               # Drag-and-drop column header rendering
│   │   │   └── Rows/                  # Row rendering (virtual scroll aware)
│   │   ├── HOC/
│   │   │   ├── index.js               # HOC barrel — all optional HOCs exported here
│   │   │   ├── withHeaderMenuCheck.jsx # Header menu always-visible check HOC
│   │   │   └── lazy/
│   │   │       ├── withCheckbox/      # Adds row checkboxes + bulk-select
│   │   │       ├── withCustomizableOptions/  # Row density, column presets UI
│   │   │       ├── withFillAvailableHeightCheck.jsx  # Fills parent height
│   │   │       ├── withHighlightRows.jsx     # Row highlight support
│   │   │       ├── withLegends.jsx           # Legend row rendering
│   │   │       ├── withSerialNumber.jsx      # Adds S.No. column
│   │   │       ├── withSplitRows.jsx         # Split/grouped rows
│   │   │       ├── withCustomNode.jsx        # Custom cell nodes
│   │   │       ├── withTaxonomy.js           # Taxonomy tree HOC (re-export)
│   │   │       └── Taxonomy/          # Expandable taxonomy tree rows
│   │   └── Utils/                     # Pure utility functions for the table
│   │
│   ├── HOC/                           # Generic layout HOCs
│   │   ├── index.jsx                  # Exports withAvailableWidth, withAvailableHeight, withTooltip
│   │   └── lazy/
│   │       ├── withAvailableWidth.jsx  # Injects measured container width
│   │       ├── withAvailableHeight.jsx # Injects measured container height
│   │       └── withTooltip.jsx         # Tooltip HOC
│   │
│   ├── Utils/
│   │   ├── ClientProperties.jsx       # Browser/client feature detection
│   │   └── functions/
│   │       └── clsx.js                # Lightweight className utility
│   │
│   ├── SimpleLoader.jsx               # Spinner / loading placeholder
│   ├── TooltipV2.jsx                  # Tooltip component
│   ├── ButtonV2.jsx                   # Button component
│   ├── IconDropdownComponent.jsx      # Icon + dropdown trigger
│   ├── InfiniteScrollerV2/            # Virtual/infinite-scroll container
│   ├── MultiLineTruncate/             # Text truncation with tooltip
│   ├── ListCustomizer/                # Column visibility drag-drop customiser
│   ├── PopperV2/                      # Popper.js-based popup primitives
│   ├── GroupedRadioOrCheckboxesV2/    # Checkbox/radio group
│   └── FakeData/                      # Demo data generators
│
└── stylesheets/
    └── GridTableV2/                   # All SCSS for GridTableV2 and its HOCs
```

## Main Entry Point

**`js/GridTableV2/GridTable.jsx`** — default export is the fully-wrapped `GridTable` component (wrapped with `withHeaderMenuCheck → withFillAvailableHeightCheck → withAvailableWidth`).

### Also exported from `GridTable.jsx`:
- `GridTableWithoutHOC` — raw `GridTable` class without any HOC wrappers
- `GirdTablePropValues` — default prop values object

## Optional HOCs

All optional HOCs are exported from `js/GridTableV2/HOC/index.js` and are lazy-loaded. Compose them around the default export:

```jsx
import GridTable from './js/GridTableV2/GridTable';
import { withCheckbox, withCustomizableOptions, withTaxonomy, withLegends, withSerialNumber, withSplitRows, withHighlightRows, withCustomNode } from './js/GridTableV2/HOC';

const EnhancedTable = withCheckbox(withCustomizableOptions(GridTable));
```

## External npm Dependencies

These packages must be installed in the consuming project:

| Package | Purpose |
|---------|---------|
| `react`, `react-dom` | Core React |
| `prop-types` | Prop validation |
| `lodash` | Utility functions (isEqual, keyBy, throttle) |
| `@tracxn/utils` | Internal utility functions (isExisty, isArray, etc.) |
| `@tracxn/pattern-base-variables` | Design token / color variables |
| `@dnd-kit/core`, `@dnd-kit/sortable` | Drag-and-drop for column reordering |
| `react-rnd` | Resizable column headers |

## Import Path Notes

All relative imports in this package are **unchanged from the source** and resolve correctly within this directory structure. The root of this package (`GridTableV2-export/`) acts as `Generic/src/` in the original monorepo.
