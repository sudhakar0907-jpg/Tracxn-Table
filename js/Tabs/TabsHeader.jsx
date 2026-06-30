import clsx from '../Utils/functions/clsx';
import TabList from './TabList';
import TabsScroller from './TabsScroller';
import SlidingIndicator from './SlidingIndicator';

/**
 * @typedef {Object} TabsHeaderTabData
 * @property {string|React.ReactNode} [title] - Tab title
 * @property {string} [name] - Tab name
 * @property {boolean} [disabled] - Disabled state
 */

/**
 * @typedef {Object} TabsHeaderProps
 * @property {TabsHeaderTabData[]} tabData - Tab configuration (required)
 * @property {number} activeTab - Active tab index (required)
 * @property {React.ReactNode} [children=null] - Tab list children
 * @property {boolean} [segmented=false] - Segmented style
 * @property {boolean} [isSecondaryTab=false] - Secondary tab style
 * @property {string} [className=''] - Container class name
 * @property {string} [childElemClassName=''] - Tab item class name
 * @property {{ isMobile?: boolean }} [client={}] - Client properties
 * @property {boolean} [bordered=true] - Show border
 * @property {string} [activeChildClassName=''] - Active tab class name
 * @property {boolean} [animate=true] - Enable animation
 * @property {'sm'|'md'} [size='sm'] - Tab size
 * @property {string} [mainClassName=''] - Main container class name
 * @property {React.RefObject} [containerRef] - Container ref
 * @property {(index: number, el: HTMLElement) => void} setTabRef - Tab ref setter (required)
 * @property {boolean} [showLeftNav=false] - Show left nav arrow
 * @property {boolean} [showRightNav=false] - Show right nav arrow
 * @property {number} [translateX=0] - Translate X for scroll
 * @property {number} [indicatorLeft=0] - Sliding indicator left
 * @property {number} [indicatorWidth=0] - Sliding indicator width
 * @property {(tab: TabsHeaderTabData, index: number) => void} onSelect - Tab select handler (required)
 * @property {() => void} onNavigateLeft - Left nav handler (required)
 * @property {() => void} onNavigateRight - Right nav handler (required)
 */

/**
 * Renders the tab header: container, nav arrows, sliding indicator, tab list.
 * @type {React.FC<TabsHeaderProps>}
 */
function TabsHeader({
    tabData,
    activeTab,
    children = null,
    segmented = false,
    isSecondaryTab = false,
    className = '',
    childElemClassName = '',
    client = {},
    bordered = true,
    activeChildClassName = '',
    animate = true,
    size = 'sm',
    mainClassName = '',
    containerRef,
    setTabRef,
    showLeftNav = false,
    showRightNav = false,
    translateX = 0,
    indicatorLeft = 0,
    indicatorWidth = 0,
    onSelect,
    onNavigateLeft,
    onNavigateRight,
}) {
    const { isMobile = false } = client;
    const hasChild = !!(children?.[activeTab] && children[activeTab]?.props?.tabData);

    return (
        <div
            ref={isMobile ? containerRef : undefined}
            className={clsx(
                'comp-tab-container',
                className,
                hasChild && 'has-child',
                mainClassName,
                bordered && 'comp-tab-container--bordered',
                isSecondaryTab && 'comp-tab__child--no-border',
            )}
            style={isMobile ? { overflow: 'auto' } : {}}>
            <TabsScroller
                isMobile={isMobile}
                showLeftNav={showLeftNav}
                showRightNav={showRightNav}
                translateX={translateX}
                animate={animate}
                onNavigateLeft={onNavigateLeft}
                onNavigateRight={onNavigateRight}
                slidingIndicator={
                    segmented && bordered ? (
                        <SlidingIndicator
                            indicatorLeft={indicatorLeft}
                            indicatorWidth={indicatorWidth}
                            animate={animate}
                            size={size}
                        />
                    ) : null
                }>
                {!!tabData.length && (
                    <TabList
                        tabData={tabData}
                        activeTab={activeTab}
                        hasActiveTabChild={hasChild}
                        setTabRef={setTabRef}
                        childElemClassName={childElemClassName}
                        activeChildClassName={activeChildClassName}
                        showLeftNav={showLeftNav}
                        showRightNav={showRightNav}
                        bordered={bordered}
                        segmented={segmented}
                        size={size}
                        onSelect={onSelect}
                    />
                )}
            </TabsScroller>
        </div>
    );
}

export default TabsHeader;
