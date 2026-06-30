# PopperV2 Component Documentation

**React 19 Compatible Popover System using Floating UI**

## 📖 Overview

PopperV2 is a flexible, headless popover component built on top of `@floating-ui/react`. It provides smart positioning, automatic collision detection, and customizable interactions—all without any global CSS requirements.

### Why PopperV2?

-   **React 19 Compatible**: Built with the latest React ecosystem
-   **Zero Global CSS**: No style conflicts or provider requirements (library-friendly)
-   **Smart Positioning**: Automatic collision detection and viewport awareness
-   **Flexible APIs**: Supports controlled, uncontrolled, and manual interaction modes
-   **Production-Ready**: Built-in accessibility, performance optimizations, and extensive customization

---

## 🏗️ Component Structure

PopperV2 consists of three composable components that work together:

```
PopperV2/
├── Manager.jsx          # Context provider & positioning logic
├── Reference.jsx        # Trigger element wrapper
├── Popup.jsx            # Floating content container
└── PopperContext.jsx    # Shared context & hooks
```

### Component Hierarchy

```jsx
<Manager>
    {' '}
    {/* Provides context & manages state */}
    <Reference>
        {' '}
        {/* Trigger/anchor element */}
        Button/Element
    </Reference>
    <Popup>
        {' '}
        {/* Floating content (portaled) */}
        Content
    </Popup>
</Manager>
```

### How Components Work Together

**Manager** acts as the orchestrator, managing state and configuration. It provides context to its children.

**Reference** wraps the trigger element (button, link, etc.) and applies necessary event handlers and ARIA attributes.

**Popup** renders the floating content in a portal, positioned relative to the Reference element with automatic collision detection.

---

## 📋 Component API

### Manager Component

The root component that orchestrates popover behavior and state management.

| Prop                  | Type                           | Default     | Description                                                                                                                                  |
| --------------------- | ------------------------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`            | `node`                         | Required    | Must contain `<Reference>` and `<Popup>` components                                                                                          |
| `interaction`         | `'click'` \| `'manual'`        | `'click'`   | How the popover opens: `'click'` auto-toggles, `'manual'` requires API                                                                       |
| `defaultOpened`       | `boolean`                      | `false`     | Initial open state (uncontrolled mode only)                                                                                                  |
| `onToggle`            | `(opened: boolean) => void`    | `undefined` | Callback when popover toggles open/closed                                                                                                    |
| `onBeforeToggle`      | `(opened: boolean) => boolean` | `undefined` | Synchronous validation before toggle; return false to prevent opening/closing                                                                |
| `placement`           | `Placement` (see below)        | `'bottom'`  | Where the popup appears relative to reference                                                                                                |
| `strategy`            | `'absolute'` \| `'fixed'`      | `'fixed'`   | Positioning strategy: `'fixed'` for portal-style (recommended), `'absolute'` for inline contexts                                             |
| `offset`              | `number`                       | `6`         | Distance (in px) between reference and popup along main axis                                                                                 |
| `crossOffset`         | `number`                       | `0`         | Distance (in px) along cross axis (for alignment fine-tuning)                                                                                |
| `width`               | `number` \| `string`           | `200`       | Popup width. Accepts numbers, numeric strings (treated as px), or CSS width strings (e.g., `'auto'`, `'fit-content'`, `'400px'`, `'20rem'`). |
| `matchReferenceWidth` | `boolean` \| `number`          | `false`     | Match popup width to reference element: `true` to match exactly, `false` to ignore, or a number for minimum width                            |
| `withArrow`           | `boolean`                      | `true`      | Whether to show arrow pointing to reference                                                                                                  |
| `zIndex`              | `number`                       | `9999`      | Z-index of the popup (high default ensures proper layering)                                                                                  |
| `slim`                | `boolean`                      | `false`     | Remove default padding for full-width content (useful for select/list)                                                                       |
| `closeOnClickOutside` | `boolean`                      | `true`      | Close when clicking outside popup                                                                                                            |
| `hideOnScroll`        | `boolean`                      | `true`      | Close when any scroll event occurs (including nested)                                                                                        |
| `disabled`            | `boolean`                      | `false`     | Prevents opening (only for `interaction='click'`)                                                                                            |

> **Note**: Styling is internally managed to maintain design consistency. Custom styles are not exposed.

#### Placement Options

12 intelligent placement positions that automatically flip when space is constrained:

```typescript
type Placement =
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end';
```

---

### Reference Component

Wraps the trigger element and applies interaction behaviors.

| Prop       | Type                 | Default  | Description                                 |
| ---------- | -------------------- | -------- | ------------------------------------------- |
| `children` | `node` \| `function` | Required | Content or render prop function             |
| `...rest`  | `any`                | -        | Additional props passed to rendered element |

> **Note**: The `disabled` prop is automatically applied from Manager's `disabled` state to both cloned elements and wrapper element for consistent behavior.

#### Render Prop API (Reference)

```typescript
children: (api: { opened: boolean; open: () => void; close: () => void; toggle: () => void }) => ReactNode;
```

---

### Popup Component

The floating content container with automatic positioning and portaling.

| Prop        | Type                 | Default  | Description                     |
| ----------- | -------------------- | -------- | ------------------------------- |
| `children`  | `node` \| `function` | Required | Content or render prop function |
| `className` | `string`             | `''`     | CSS class for popup container   |

> **Note**: Inline `style` prop is not exposed to maintain design consistency. Use `className` for custom styling needs.

#### Render Prop API (Popup)

```typescript
children: (api: { opened: boolean; open: () => void; close: () => void; toggle: () => void }) => ReactNode;
```

---

## 🎨 Usage Examples

### 1. Basic Click Popover (Uncontrolled)

The simplest implementation with zero state management:

```jsx
import * as Popper from '@tracxn/ui-components/Generic/PopperV2';
import ButtonV2 from '@tracxn/ui-components/Generic/ButtonV2';

function BasicExample() {
    return (
        <Popper.Manager>
            <Popper.Reference>
                <ButtonV2>Click Me</ButtonV2>
            </Popper.Reference>
            <Popper.Popup>
                <div>
                    <h3>Popover Title</h3>
                    <p>This is the content of the popover.</p>
                </div>
            </Popper.Popup>
        </Popper.Manager>
    );
}
```

**What we get:**

-   Auto-opens on click
-   Auto-closes on outside click, ESC (default), or scroll
-   Smart positioning with auto-flip
-   Arrow indicator included
-   Full accessibility support

---

### 2. Using onToggle Callback

Track popover state changes and perform side effects:

```jsx
import * as Popper from '@tracxn/ui-components/Generic/PopperV2';
import ButtonV2 from '@tracxn/ui-components/Generic/ButtonV2';

function CallbackExample() {
    const handleToggle = opened => {
        console.log('Popover is now:', opened ? 'open' : 'closed');
        // Perform analytics, logging, or other side effects
    };

    return (
        <Popper.Manager onToggle={handleToggle}>
            <Popper.Reference>
                <ButtonV2>Toggle with Callback</ButtonV2>
            </Popper.Reference>
            <Popper.Popup>
                <div>
                    <h3>Popover with Callback</h3>
                    <p>State changes are logged via onToggle</p>
                </div>
            </Popper.Popup>
        </Popper.Manager>
    );
}
```

**Use cases:**

-   Analytics tracking
-   Logging state changes
-   Triggering side effects on open/close

---

### 3. Manual Interaction (No Auto-Toggle)

Explicit control with separate open/close/toggle buttons:

```jsx
import * as Popper from '@tracxn/ui-components/Generic/PopperV2';

function ManualExample() {
    return (
        <Popper.Manager interaction="manual">
            <Popper.Reference>
                {({ open, close, toggle }) => (
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={open}>Open</button>
                        <button onClick={close}>Close</button>
                        <button onClick={toggle}>Toggle</button>
                    </div>
                )}
            </Popper.Reference>
            <Popper.Popup>
                <div>Manually controlled popover</div>
            </Popper.Popup>
        </Popper.Manager>
    );
}
```

**Use cases:**

-   Split open/close actions across multiple triggers
-   Custom interaction patterns with separate open/close buttons
-   Complex trigger scenarios requiring programmatic control

---

### 4. Async Validation with onBeforeToggle

Prevent opening/closing based on async validation:

```jsx
import * as Popper from '@tracxn/ui-components/Generic/PopperV2';
import ButtonV2 from '@tracxn/ui-components/Generic/ButtonV2';

function ValidationExample() {
    const handleBeforeToggle = async willBeOpened => {
        if (willBeOpened) {
            // Validate before opening
            const hasPermission = await checkUserPermission();
            if (!hasPermission) {
                alert('You do not have permission to view this content');
                return false; // Prevent opening
            }
        }
        return true; // Allow toggle
    };

    return (
        <Popper.Manager onBeforeToggle={handleBeforeToggle}>
            <Popper.Reference>
                <ButtonV2>Open with Validation</ButtonV2>
            </Popper.Reference>
            <Popper.Popup>
                <div>
                    <h3>Protected Content</h3>
                    <p>Only authorized users can view this</p>
                </div>
            </Popper.Popup>
        </Popper.Manager>
    );
}
```

**Use cases:**

-   Permission-based content access
-   Form validation before showing confirmation
-   Async data checks before opening
-   Preventing closing with unsaved changes

---

### 5. Using Render Props (Programmatic Control)

Access popover API inside content for "Save & Close" or "Cancel" patterns:

```jsx
import * as Popper from '@tracxn/ui-components/Generic/PopperV2';

function RenderPropsExample() {
    return (
        <Popper.Manager>
            <Popper.Reference>
                <button>Open Popover</button>
            </Popper.Reference>
            <Popper.Popup>
                {({ close, opened }) => (
                    <div>
                        <h3>Dynamic Content</h3>
                        <p>Currently: {opened ? 'Open' : 'Closed'}</p>
                        <button onClick={close}>Close Manually</button>
                        <button
                            onClick={() => {
                                // Perform action then close
                                console.log('Action performed');
                                close();
                            }}>
                            Save & Close
                        </button>
                    </div>
                )}
            </Popper.Popup>
        </Popper.Manager>
    );
}
```

**Use cases:**

-   Forms with submit/cancel actions
-   Confirmation dialogs
-   Multi-step wizards where actions trigger close

---

### 6. Smart Placement with Auto-Flip

12 placement options with automatic collision detection:

```jsx
<Popper.Manager placement="right-start">
    <Popper.Reference>
        <button>Positioned Right</button>
    </Popper.Reference>
    <Popper.Popup>
        <div>Appears on the right side (flips if no space)</div>
    </Popper.Popup>
</Popper.Manager>
```

**Available placements:**
`top`, `top-start`, `top-end`, `right`, `right-start`, `right-end`, `bottom`, `bottom-start`, `bottom-end`, `left`, `left-start`, `left-end`

Floating UI automatically flips to the opposite side when constrained by viewport edges.

---

### 7. Customization Options

```jsx
<Popper.Manager
    placement="bottom-start"
    offset={20}
    crossOffset={10}
    width={300}
    withArrow={false}
    closeOnClickOutside={false}>
    <Popper.Reference>
        <ButtonV2 variant="primary">Customized Popover</ButtonV2>
    </Popper.Reference>
    <Popper.Popup className="custom-popover-class">
        <div>Popover with custom behavior</div>
    </Popper.Popup>
</Popper.Manager>
```

**Customization capabilities:**

-   Adjust spacing with `offset` prop (main axis distance)
-   Fine-tune alignment with `crossOffset` prop (cross axis distance)
-   Set width with `width` prop (number, numeric string, or CSS width like `'auto'`/`'fit-content'`)
-   Match reference width with `matchReferenceWidth={true}` for exact match or number for minimum width (useful for dropdowns)
-   Remove arrow with `withArrow={false}`
-   Disable auto-dismiss behaviors (except ESC, which is always enabled)
-   Pass any component as Reference children (e.g., ButtonV2, custom components)
-   Apply custom CSS classes via `className` prop on Popup

> **Note**: Inline styles are not exposed to maintain design consistency. Use `className` for styling needs.

---

## 🔧 Real-World Use Cases

### Use Case 1: Dropdown with Matched Width

```jsx
function DropdownExample() {
    const options = ['Option 1', 'Option 2', 'Option 3', 'Option 4'];

    return (
        <Popper.Manager matchReferenceWidth placement="bottom-start">
            <Popper.Reference>
                <button style={{ width: 200 }}>Select Option</button>
            </Popper.Reference>
            <Popper.Popup>
                {({ close }) => (
                    <div>
                        {options.map(option => (
                            <button
                                key={option}
                                onClick={() => {
                                    console.log('Selected:', option);
                                    close();
                                }}
                                style={{ display: 'block', width: '100%' }}>
                                {option}
                            </button>
                        ))}
                    </div>
                )}
            </Popper.Popup>
        </Popper.Manager>
    );
}
```

---

### Use Case 2: Form Popover with Validation

```jsx
function FormPopover() {
    const [value, setValue] = useState('');

    return (
        <Popper.Manager>
            <Popper.Reference>
                <button>Add Item</button>
            </Popper.Reference>
            <Popper.Popup>
                {({ close }) => {
                    const handleSubmit = e => {
                        e.preventDefault();
                        if (value.trim()) {
                            console.log('Submitted:', value);
                            close();
                            setValue('');
                        }
                    };

                    return (
                        <form onSubmit={handleSubmit}>
                            <input
                                type="text"
                                value={value}
                                onChange={e => setValue(e.target.value)}
                                placeholder="Enter value"
                                autoFocus
                            />
                            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                                <button type="submit">Save</button>
                                <button type="button" onClick={close}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    );
                }}
            </Popper.Popup>
        </Popper.Manager>
    );
}
```

---

### Use Case 3: Confirmation Dialog

```jsx
function DeleteConfirmation({ onConfirm }) {
    return (
        <Popper.Manager interaction="manual">
            <Popper.Reference>{({ open }) => <button onClick={open}>Delete</button>}</Popper.Reference>
            <Popper.Popup>
                {({ close }) => (
                    <div>
                        <h4>Confirm Delete</h4>
                        <p>Are you sure you want to delete this item?</p>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button
                                onClick={() => {
                                    onConfirm();
                                    close();
                                }}>
                                Yes, Delete
                            </button>
                            <button onClick={close}>Cancel</button>
                        </div>
                    </div>
                )}
            </Popper.Popup>
        </Popper.Manager>
    );
}
```

---

### Use Case 4: Nested Menu System

```jsx
<Popper.Manager>
    <Popper.Reference>
        <button>Options Menu</button>
    </Popper.Reference>
    <Popper.Popup>
        <div>
            <button>Edit</button>
            <button>Share</button>
            <Popper.Manager placement="right-start">
                <Popper.Reference>
                    <button>More Actions →</button>
                </Popper.Reference>
                <Popper.Popup>
                    <div>
                        <button>Archive</button>
                        <button>Duplicate</button>
                        <button>Export</button>
                    </div>
                </Popper.Popup>
            </Popper.Manager>
        </div>
    </Popper.Popup>
</Popper.Manager>
```

---

## 🎯 API Reference

### Context API (usePopperContext)

Internal hook used by `Reference` and `Popup` components. Can be used for advanced custom implementations:

```typescript
{
  // State
  opened: boolean,

  // Programmatic API
  api: {
    opened: boolean,
    open: () => void,
    close: () => void,
    toggle: () => void,
  },

  // Floating UI internals
  refs: { setReference, setFloating },
  floatingStyles: CSSProperties,
  context: FloatingContext,
  getReferenceProps: () => object,
  getFloatingProps: () => object,

  // Configuration
  withArrow: boolean,
  arrowRef: RefObject,
}
```

> **Note**: Style-related properties (`popoverStyle`, `arrowStyle`) are not exposed to maintain design consistency.

---

## 🎓 Best Practices & Recommendations

### Development Guidelines

1. **Use uncontrolled mode** - Component manages its own state (no external state needed)
2. **Use onToggle** for side effects (analytics, logging) rather than trying to control state externally
3. **Use onBeforeToggle** for async validation (permissions, data checks) before allowing open/close
4. **Use manual interaction** for custom trigger patterns requiring separate open/close/toggle controls
5. **Leverage render props** when content needs programmatic close buttons
6. **Test on viewport edges** to verify auto-flip behavior
7. **Pass component children directly** to Reference to maintain component types (e.g., ButtonV2)
8. **Avoid CSS transforms** on reference element ancestors (breaks fixed positioning)

### Performance Considerations

-   Keep popup content lightweight to avoid re-render costs
-   Use React.memo for complex popup content
-   Avoid heavy computations inside render prop functions
-   Close popovers when not needed (don't leave them open unnecessarily)

### Design Consistency

-   **Internal styling baseline**: This component uses internally managed base styles to maintain design consistency
-   **Limited customization**: Only `className` prop is exposed on Popup; inline `style`, `popoverStyle`, and `arrowStyle` props are not available
-   **Standardized appearance**: All popovers across the application will have consistent baseline look and feel
-   **CSS class customization**: Use `className` for specific styling needs while maintaining design system consistency

---

## � Comparison with Previous Implementation

### Before (react-popper v2)

Required ~70-80 lines of boilerplate code per usage:

-   Manual state management (useState)
-   Manual refs management
-   Manual outside click detection (useEffect + event listeners)
-   Manual ESC key handling (useEffect + event listeners)
-   Manual scroll handling (useEffect + event listeners)
-   Manual focus management
-   Manual ARIA attributes
-   Conditional rendering logic

```jsx
// Simplified example - actual implementation was much longer
const [isOpen, setIsOpen] = useState(false);
const popupRef = useRef();

useEffect(() => {
    // 15 lines for outside click handler
}, [isOpen]);

useEffect(() => {
    // 10 lines for ESC handler
}, [isOpen]);

// ... more boilerplate
```

### After (PopperV2 with Floating UI)

All functionality built-in, ~10-15 lines of code:

```jsx
<Popper.Manager placement="bottom-start">
    <Popper.Reference>
        <button>Toggle</button>
    </Popper.Reference>
    <Popper.Popup>
        <div>Content</div>
    </Popper.Popup>
</Popper.Manager>
```

**Improvements:**

-   ✅ **85% less boilerplate code** per usage
-   ✅ **Built-in state management** (uncontrolled by default)
-   ✅ **Automatic interaction handling** (click, dismiss, scroll, ESC)
-   ✅ **Built-in accessibility** (ARIA, focus management, keyboard)
-   ✅ **React 19 compatible** (using Floating UI v0.26.0+)
-   ✅ **Zero global CSS** (no style conflicts)
-   ✅ **Better DX** (developer experience) with render props and flexible APIs
-   ✅ **Consistent design** (internally managed styling for uniformity)

---

### Props Comparison Tables

#### Manager Component Props

| Prop Name             | Old Popper (v1)                     | New PopperV2 (Floating UI)           | Status         | Notes                                                                                                                                                                                                                                                                                                        |
| --------------------- | ----------------------------------- | ------------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `children`            | ✅ Required                         | ✅ Required                          | **Existing**   | No change - must contain Reference and Popup                                                                                                                                                                                                                                                                 |
| `interaction`         | ❌ Not available                    | ✅ `'click' \| 'manual'`             | **New**        | Simplifies interaction control - automatic click toggle vs manual control                                                                                                                                                                                                                                    |
| `defaultOpened`       | ⚠️ `defaultOpen`                    | ✅ `defaultOpened`                   | **Renamed**    | **Better naming**: Follows global naming conventions (past tense for initial state)                                                                                                                                                                                                                          |
| `onToggle`            | ✅ `onToggle`                       | ✅ `onToggle`                        | **Existing**   | No change - callback when popover toggles. Same functionality and naming                                                                                                                                                                                                                                     |
| `onBeforeToggle`      | ✅ `function`                       | ✅ `function`                        | **Existing**   | No change - async validation before toggle. Return false to prevent opening/closing                                                                                                                                                                                                                          |
| `placement`           | ✅ `string`                         | ✅ `Placement`                       | **Enhanced**   | Same prop name, now with TypeScript types and better auto-complete support                                                                                                                                                                                                                                   |
| `offset`              | ⚠️ Via `modifiers.offset`           | ✅ `number`                          | **Simplified** | Extracted from complex modifiers object to simple number prop (main axis distance)                                                                                                                                                                                                                           |
| `crossOffset`         | ⚠️ Via `modifiers.offset.crossAxis` | ✅ `number`                          | **New**        | Fine-tune alignment along cross axis - extracted from modifiers for easier use                                                                                                                                                                                                                               |
| `width`               | ✅ `number \| string` (200)         | ✅ `number \| string` (200)          | **Existing**   | Default width is 200px (unchanged). Supports numbers, numeric strings (treated as px), and CSS width strings (e.g., `'auto'`, `'fit-content'`, `'400px'`, `'20rem'`).                                                                                                                                        |
| `matchReferenceWidth` | ❌ Not available                    | ✅ `boolean \| number`               | **New**        | Automatically match popup width to reference element: `true` for exact match, `false` to ignore, or number for minimum width - powered by Floating UI's size middleware. Perfect for dropdowns/select menus.                                                                                                 |
| `withArrow`           | ⚠️ `showArrow`                      | ✅ `withArrow`                       | **Renamed**    | **Better naming**: `with` prefix follows React conventions (e.g., withRouter)                                                                                                                                                                                                                                |
| `closeOnClickOutside` | ⚠️ `hideOnOutsideClick`             | ✅ `closeOnClickOutside`             | **Renamed**    | **Better naming**: "close" is clearer than "hide", more standard terminology                                                                                                                                                                                                                                 |
| `closeOnEscape`       | ✅ Built-in (hardcoded)             | ✅ Always enabled                    | **Built-in**   | **Default behavior**: ESC key always closes popover. Not exposed as prop to maintain consistent UX across all popovers.                                                                                                                                                                                      |
| `hideOnScroll`        | ✅ `boolean`                        | ✅ `boolean`                         | **Existing**   | No change - same functionality and naming                                                                                                                                                                                                                                                                    |
| `disabled`            | ✅ `boolean`                        | ✅ `boolean`                         | **Existing**   | No change - same functionality and naming                                                                                                                                                                                                                                                                    |
| `zIndex`              | ✅ `number` (default: 1070)         | ✅ `number` (default: 9999)          | **Enhanced**   | **Increased default**: 9999 ensures popovers always appear above standard UI layers (modals: 1040-1060, tooltips: 1070, lightgallery: 1080-1083). Portal rendering provides fallback, but high z-index guarantees compatibility with legacy components and nested scenarios. Customizable for special cases. |
| `slim`                | ✅ `boolean` (padding control)      | ✅ `boolean`                         | **Existing**   | No change - removes default padding when true. Essential for select dropdowns, list menus, and other full-width content where padding would cause layout issues. Same functionality and naming.                                                                                                              |
| `centerArrow`         | ✅ `boolean`                        | ❌ Removed                           | **Deprecated** | **Reason**: Arrow positioning now automatic based on reference element. Manual positioning rarely needed.                                                                                                                                                                                                    |
| `arrowPosition`       | ✅ `object` (top/right/bottom/left) | ❌ Removed                           | **Deprecated** | **Reason**: Arrow positioning fully automatic with Floating UI. Manual pixel-perfect positioning no longer needed.                                                                                                                                                                                           |
| `clickEventOptions`   | ✅ `boolean \| object`              | ❌ Removed                           | **Deprecated** | **Reason**: Event handling optimized internally. Capture/bubble phase automatically managed for nested popovers.                                                                                                                                                                                             |
| `positionFixed`       | ✅ `boolean` (default: true)        | ✅ `strategy: 'absolute' \| 'fixed'` | **Replaced**   | **Migration**: Use `strategy='fixed'` (default) for portal positioning. The new prop offers standard Floating UI values with better semantics than a boolean. `'fixed'` prevents scroll issues with autofocus elements.                                                                                      |
| `modifiers`           | ✅ Complex object                   | ❌ Removed                           | **Deprecated** | **Reason**: Complex API with poor DX. Replaced by direct props (`placement`, `offset`, `crossOffset`) and built-in smart middleware.                                                                                                                                                                         |
| `eventsEnabled`       | ✅ `boolean`                        | ❌ Removed                           | **Deprecated** | **Reason**: Event handling automatically optimized. Floating UI's autoUpdate manages listeners efficiently.                                                                                                                                                                                                  |

##### Legacy Popper.js modifiers → PopperV2 mapping

To avoid any confusion around the old `modifiers` API, here is an explicit mapping of each legacy modifier to our new props/behavior.

| Old modifier / option                                                 | PopperV2 alternative                             | Status      | Notes                                                                                                                                     |
| --------------------------------------------------------------------- | ------------------------------------------------ | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `shift`                                                               | Built-in shift middleware                        | Built-in    | Always enabled to keep popup within viewport with 6px padding. Shift padding is not exposed as a configurable prop.                       |
| `offset`                                                              | `offset` (main axis), `crossOffset` (cross axis) | Mapped      | Direct, simpler props replace the object form.                                                                                            |
| `keepTogether`                                                        | Internal layout behavior                         | Built-in    | No longer configurable; Floating UI keeps reference and popup “together” automatically.                                                   |
| `arrow` (incl. `node`)                                                | `withArrow`                                      | Mapped      | Arrow positioning is automatic; we expose a boolean to render the arrow. Custom arrow node is not exposed to preserve design consistency. |
| `flip` (incl. `behavior`/`behaviour`, `padding`, `boundariesElement`) | Automatic flip                                   | Built-in    | Flip is on by default. Advanced options (fallback placements, padding, boundaries element) are not exposed in v2.                         |
| `inner`                                                               | —                                                | Deprecated  | Rarely used. Achievable via custom strategies/negative offsets, which we do not expose.                                                   |
| `preventOverflow` (incl. `padding`, `boundariesElement`, `priority`)  | Automatic overflow handling                      | Built-in    | Managed by Floating UI’s detect/shift logic. Defaults to viewport boundaries; not configurable via props.                                 |
| `hide`                                                                | Automatic visibility management                  | Built-in    | Content remains visible/hidden appropriately based on overflow; no manual toggle needed.                                                  |
| `computeStyle` (incl. `gpuAcceleration`)                              | Internal                                         | Deprecated  | Implementation detail in Popper.js; Floating UI handles styles via React—no user control required.                                        |
| `applyStyle`                                                          | Internal                                         | Deprecated  | Implementation detail. React rendering replaces direct style mutation.                                                                    |
| `escapeWithReference`                                                 | —                                                | Deprecated  | Strategy differs in Floating UI; portal + built-in overflow handling remove the need for this flag.                                       |
| `boundariesElement` (modifier option)                                 | Viewport (default)                               | Not exposed | We default to viewport/root boundary. Advanced boundary customization isn’t exposed in v2.                                                |
| `padding` (modifier option)                                           | Internal defaults                                | Not exposed | Reasonable defaults; not exposed as a prop.                                                                                               |

#### Reference Component Props

| Prop Name  | Old Popper (v1)               | New PopperV2 (Floating UI) | Status         | Notes                                                                                                        |
| ---------- | ----------------------------- | -------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| `children` | ✅ Node or function           | ✅ Node or function        | **Existing**   | Both versions support direct children and render props                                                       |
| `element`  | ✅ `string` (default: 'span') | ❌ Removed                 | **Deprecated** | **Reason**: Pass your component directly as children; Reference no longer supports element overriding props. |

**Render Prop API Changes:**

| API Property   | Old Popper (v1) | New PopperV2 | Status      | Notes                                                                           |
| -------------- | --------------- | ------------ | ----------- | ------------------------------------------------------------------------------- |
| `visible`      | ✅ `boolean`    | ⚠️ `opened`  | **Renamed** | **Better naming**: "opened" is more semantically clear for state than "visible" |
| `showPopper`   | ✅ `function`   | ⚠️ `open`    | **Renamed** | **Better naming**: Shorter, clearer verb. Matches standard open/close pattern   |
| `hidePopper`   | ✅ `function`   | ⚠️ `close`   | **Renamed** | **Better naming**: Shorter, matches "open". Standard open/close terminology     |
| `togglePopper` | ✅ `function`   | ⚠️ `toggle`  | **Renamed** | **Better naming**: Removed redundant "Popper" suffix. Cleaner API               |

#### Popup Component Props

| Prop Name        | Old Popper (v1)                    | New PopperV2 (Floating UI) | Status         | Notes                                                                                                     |
| ---------------- | ---------------------------------- | -------------------------- | -------------- | --------------------------------------------------------------------------------------------------------- |
| `children`       | ✅ Render prop function (required) | ✅ Node or function        | **Enhanced**   | Now supports both direct children and render props - more flexible                                        |
| `className`      | ✅ Direct prop                     | ✅ Direct prop             | **Existing**   | Same functionality - CSS class support on popup container                                                 |
| `popupClassName` | ✅ `string`                        | ❌ Merged into `className` | **Deprecated** | **Reason**: Redundant with `className`. Single `className` prop is clearer and follows React conventions. |
| `id`             | ✅ `string`                        | ❌ Removed                 | **Deprecated** | **Reason**: IDs should be applied to content inside Popup, not the container. Prevents ID conflicts.      |
| `owns`           | ✅ `string` (aria-owns)            | ❌ Removed                 | **Deprecated** | **Reason**: ARIA ownership now handled automatically. Floating UI manages accessible relationships.       |

**Render Prop API Changes (from react-popper):**

| API Property      | Old Popper (v1)            | New PopperV2   | Status         | Notes                                                                                                        |
| ----------------- | -------------------------- | -------------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| `ref`             | ✅ Required in render prop | ❌ Not exposed | **Deprecated** | **Reason**: Ref management fully automatic. No manual ref attachment needed.                                 |
| `style`           | ✅ From render prop        | ❌ Not exposed | **Deprecated** | **Reason**: Styles automatically applied. Design consistency enforced. Use `className` for customization.    |
| `placement`       | ✅ From render prop        | ❌ Not needed  | **Deprecated** | **Reason**: Managed by Manager component. Accessing in Popup was confusing. Get from Manager if needed.      |
| `scheduleUpdate`  | ✅ Function in render prop | ❌ Removed     | **Deprecated** | **Reason**: Floating UI's autoUpdate handles all position updates automatically. Manual updates unnecessary. |
| `arrowProps`      | ✅ `{ ref, style }`        | ❌ Not exposed | **Deprecated** | **Reason**: Arrow built-in with `withArrow` prop. Automatic positioning, no manual setup.                    |
| `outOfBoundaries` | ✅ `boolean`               | ❌ Removed     | **Deprecated** | **Reason**: Collision detection automatic via flip() and shift() middleware. No manual boundary checking.    |

**New Render Prop API:**

| API Property | New PopperV2  | Notes                                                          |
| ------------ | ------------- | -------------------------------------------------------------- |
| `opened`     | ✅ `boolean`  | Current open/closed state - renamed from "visible" for clarity |
| `open`       | ✅ `function` | Opens the popover - renamed from "showPopper" for brevity      |
| `close`      | ✅ `function` | Closes the popover - renamed from "hidePopper" for consistency |
| `toggle`     | ✅ `function` | Toggles open/closed - renamed from "togglePopper", cleaner API |

---

### Migration Impact Analysis

**Props that got simpler:**

-   🔄 `modifiers` array → Simple `placement`, `offset`, and `crossOffset` props
-   🔄 Manual state management → Built-in uncontrolled state with `defaultOpened`
-   🔄 Render prop refs → Optional render props with direct children support

**Props that became automatic:**

-   🤖 `scheduleUpdate` → Automatic via `autoUpdate`
-   🤖 `outOfBoundaries` → Automatic collision detection
-   🤖 `strategy` → Intelligent internal handling
-   🤖 `eventsEnabled` → Smart listener management

**Props that stayed consistent:**

-   ✨ `onToggle` → Same callback pattern as old version
-   ✨ `onBeforeToggle` → Same async validation support
-   ✨ `interaction` → Clear intent (click vs manual)
-   ✨ `closeOnClickOutside` / `closeOnEscape` / `hideOnScroll` → Declarative behavior control

**Why this is better:**

1. **Reduced complexity**: From ~80 lines to ~15 lines per usage
2. **Fewer props to learn**: Core functionality available through 6-8 props vs 15+ modifiers
3. **Better defaults**: Smart behavior out of the box
4. **Type safety**: Direct props are easier to type than modifier arrays
5. **Maintenance**: Less code to maintain and debug
6. **Simpler mental model**: No controlled vs uncontrolled complexity - always uncontrolled

---

## 🎯 Key Features & Technical Details

### 1. **Zero Global CSS Dependencies**

PopperV2 has **zero global CSS requirements**, making it ideal for internal component libraries. All styling is internally managed to ensure design consistency across the application without exposing customization props that could lead to visual inconsistencies.

### 2. **Smart Positioning with Auto-Correction**

Powered by Floating UI middleware:

-   **Auto-flip**: Switches to opposite side when space is constrained
-   **Auto-shift**: Slides along axis to stay visible in viewport (6px padding from viewport edges)
-   **Offset control**: Main axis (`offset`) and cross axis (`crossOffset`) spacing
-   **Size matching**: `matchReferenceWidth` uses size middleware to sync popup width with reference (can be boolean or number for minimum width)
-   **Collision detection**: Works with viewport edges and scroll containers
-   **Responsive**: Updates position on window resize and scroll

### 3. **Portal Rendering**

-   Popup is rendered via `FloatingPortal` (outside DOM hierarchy)
-   Prevents z-index conflicts with parent containers
-   Avoids overflow clipping issues
-   Portal target is `document.body` by default

### 4. **Built-in Accessibility**

-   ARIA attributes applied automatically (`aria-expanded`, `aria-haspopup`, `aria-controls`)
-   ESC key dismissal (always enabled as default behavior)
-   Focus management handled by Floating UI's `useInteractions` hooks
-   Appropriate role attributes (`dialog`, `menu`, etc.) via `useRole` hook
-   Keyboard navigation support

### 5. **Performance Optimizations**

-   Uses `autoUpdate` for efficient position updates (only when needed)
-   `useMemo` optimizations for context values to prevent unnecessary re-renders
-   Listener cleanup on unmount
-   Lazy event binding (only when popover is open)

### 6. **Advanced Scroll Handling**

-   `hideOnScroll={true}` uses **capture phase** listeners
-   Catches scroll from nested containers (not just window scroll)
-   Automatically cleans up listeners when popup closes
-   Prevents memory leaks with proper cleanup

### 7. **Two Interaction Modes**

**Click Mode (Default):**

```jsx
<Popper.Manager>
    {' '}
    {/* interaction="click" by default */}
    <Popper.Reference>
        <button>Toggle</button>
    </Popper.Reference>
    <Popper.Popup>Content</Popper.Popup>
</Popper.Manager>
```

-   Opens/closes on click automatically
-   Built-in outside click and ESC handling

**Manual Mode:**

```jsx
<Popper.Manager interaction="manual">
    <Popper.Reference>
        {({ open, close, toggle }) => (
            <div>
                <button onClick={open}>Open</button>
                <button onClick={close}>Close</button>
            </div>
        )}
    </Popper.Reference>
</Popper.Manager>
```

-   No auto-toggle on click
-   Programmatic control via render props
-   Still respects dismiss behaviors (outside click, ESC, scroll)

---

## 🐛 Common Issues & Solutions

| Issue                     | Cause                              | Solution                                                                              |
| ------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------- |
| Popup doesn't appear      | Components not children of Manager | Ensure Reference and Popup are direct children of Manager                             |
| Wrong positioning         | CSS transform on ancestor          | Avoid transforms on parent elements or use different positioning strategy             |
| Wrong alignment           | Default offset not suitable        | Adjust `offset` (main axis) or `crossOffset` (cross axis) props for fine-tuning       |
| Outside click not working | Conflicting event handlers         | Check `closeOnClickOutside={true}` (default) and verify no stopPropagation on parents |
| ESC key not working       | Input field focus or modal overlay | ESC is always enabled - check for conflicting event handlers preventing propagation   |
| Arrow not visible         | Custom styles hiding it            | Check `withArrow={true}` (default) and verify arrow styles                            |
| Nested popovers interfere | Shared state between Managers      | Each Manager has isolated state—avoid sharing state variables                         |
| Memory leaks              | Component unmounting issues        | PopperV2 handles cleanup automatically—verify no circular references in content       |

---

## � Additional Resources

-   **Floating UI Documentation**: [https://floating-ui.com/docs/react](https://floating-ui.com/docs/react)
-   **Storybook Examples**: Check `src/stories/Generic/PopperV2/` for live demos

---

## 🎉 Summary

PopperV2 delivers a **production-ready, React 19 compatible popover solution** with:

✅ **85% less boilerplate** compared to previous implementation  
✅ **Zero global CSS** (perfect for reusable libraries)  
✅ **Smart positioning** (auto-flip, auto-shift, collision detection)  
✅ **Two flexible modes** (click, manual)  
✅ **Built-in interactions** (outside click, ESC [always enabled], scroll handling)  
✅ **Full accessibility** (ARIA attributes, keyboard navigation, focus management)
✅ **Render props support** (programmatic control when needed)  
✅ **Performance optimized** (memoization, efficient updates, auto-cleanup)  
✅ **Composable architecture** (nested popovers, flexible trigger elements via children)  
✅ **Design consistency** (internally managed styling, no custom style props exposed)

**Ideal for internal use with standardized design system—focuses on behavior customization rather than visual customization.**
