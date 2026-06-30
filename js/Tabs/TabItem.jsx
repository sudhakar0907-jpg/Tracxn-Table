import clsx from '../Utils/functions/clsx';
import { getBorderRadiusClasses } from './utils';

/**
 * @typedef {Object} TabItemTabData
 * @property {string|React.ReactNode} [title] - Tab title
 * @property {string} [name] - Tab name
 * @property {boolean} [disabled] - Disabled state
 */

/**
 * @typedef {Object} TabItemProps
 * @property {TabItemTabData} tab - Tab data (required)
 * @property {number} index - Tab index (required)
 * @property {boolean} isActive - Active state (required)
 * @property {string} [childClassName=''] - Child class name
 * @property {string} [childElemClassName=''] - Tab element class name
 * @property {string} [activeChildClassName=''] - Active tab class name
 * @property {boolean} [showLeftNav=false] - Show left nav arrow
 * @property {boolean} [showRightNav=false] - Show right nav arrow
 * @property {boolean} [isLastTab=false] - Is last tab
 * @property {boolean} [bordered=true] - Show border
 * @property {boolean} [segmented=false] - Segmented style
 * @property {'sm'|'md'} [size='sm'] - Tab size
 * @property {boolean} [disabled=false] - Disabled state
 * @property {(tab: TabItemTabData, index: number) => void} onSelect - Select handler (required)
 * @property {(el: HTMLElement) => void} [tabRef] - Tab element ref callback
 */

/**
 * Single tab item - renders tab title, handles click, disabled state.
 * @type {React.FC<TabItemProps>}
 */
const TabItem = ({
    tab,
    index,
    isActive,
    childClassName = '',
    childElemClassName = '',
    activeChildClassName = '',
    showLeftNav = false,
    showRightNav = false,
    isLastTab = false,
    bordered = true,
    segmented = false,
    size = 'sm',
    disabled = false,
    onSelect,
    tabRef,
}) => (
    <div
        ref={tabRef}
        data-walk-through-id={`tab-header-element-${tab.name || tab.title}`}
        className={clsx(
            childElemClassName,
            'txn--display-inline-block',
            'comp-tab__elem',
            isActive && 'active',
            disabled && 'comp-tab--disabled',
            !showLeftNav && index === 0 && !bordered && 'comp-tab--no-left-nav',
            !showRightNav && isLastTab && 'comp-tab--no-right-nav',
            childClassName,
            isActive && activeChildClassName,
            segmented && bordered && getBorderRadiusClasses(size),
        )}
        aria-disabled={disabled}
        name={tab.name || tab.title}
        onKeyDown={e => {
            if (disabled) {
                return;
            }
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(tab, index);
            }
        }}
        onClick={() => (!disabled ? onSelect(tab, index) : undefined)}
        role="button"
        tabIndex={disabled ? -1 : 0}>
        {tab.title}
    </div>
);

export default TabItem;
