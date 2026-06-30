import TabItem from './TabItem';

/**
 * @typedef {Object} TabListTabData
 * @property {string|React.ReactNode} [title] - Tab title
 * @property {string} [name] - Tab name
 * @property {boolean} [disabled] - Disabled state
 */

/**
 * @typedef {Object} TabListProps
 * @property {TabListTabData[]} tabData - Tab configuration (required)
 * @property {number} activeTab - Active tab index (required)
 * @property {boolean} [hasActiveTabChild=false] - Whether active tab has nested tab (from TabsHeader)
 * @property {(index: number, el: HTMLElement) => void} setTabRef - Tab ref setter (required)
 * @property {string} [childElemClassName=''] - Tab item class name
 * @property {string} [activeChildClassName=''] - Active tab class name
 * @property {boolean} [showLeftNav=false] - Show left nav arrow
 * @property {boolean} [showRightNav=false] - Show right nav arrow
 * @property {boolean} [bordered=true] - Show border
 * @property {boolean} [segmented=false] - Segmented style
 * @property {'sm'|'md'} [size='sm'] - Tab size
 * @property {(tab: TabListTabData, index: number) => void} onSelect - Tab select handler (required)
 */

/**
 * Renders the list of tab items. Does NOT mutate tabData.
 * @type {React.FC<TabListProps>}
 */
function TabList({
    tabData,
    activeTab,
    hasActiveTabChild = false,
    setTabRef,
    childElemClassName = '',
    activeChildClassName = '',
    showLeftNav = false,
    showRightNav = false,
    bordered = true,
    segmented = false,
    size = 'sm',
    onSelect,
}) {
    return (
        <>
            {tabData.map((tab, index) => {
                const isActiveTab = activeTab === index;
                const isLastTab = index === tabData.length - 1;

                let childClassName = '';
                if (isActiveTab && hasActiveTabChild) {
                    childClassName = 'comp-tab__parent-active';
                } else if (isActiveTab) {
                    childClassName = 'active';
                }

                return (
                    <TabItem
                        key={typeof tab.title !== 'string' ? tab.titleText : tab.title}
                        tab={tab}
                        index={index}
                        isActive={isActiveTab}
                        childClassName={childClassName}
                        childElemClassName={childElemClassName}
                        activeChildClassName={activeChildClassName}
                        showLeftNav={showLeftNav}
                        showRightNav={showRightNav}
                        isLastTab={isLastTab}
                        bordered={bordered}
                        segmented={segmented}
                        size={size}
                        disabled={tab.disabled}
                        onSelect={onSelect}
                        tabRef={el => setTabRef(index, el)}
                    />
                );
            })}
        </>
    );
}

export default TabList;
