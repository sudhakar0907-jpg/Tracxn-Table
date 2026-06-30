import { openNewWindow } from '@tracxn/utils/build/es/browser';
import { useCallback, useEffect, useMemo } from 'react';
import { DEFAULT_BOOL_FUNCTION, EMPTY_ARRAY, EMPTY_FUNCTION, EMPTY_OBJECT } from '../../constant';
import '../../stylesheets/Tabs.scss';
import StickyComponent from '../StickyComponent';
import ClientProperties from '../Utils/ClientProperties';
import clsx from '../Utils/functions/clsx';
import { DEFAULT_SIZE, pillTabVariantConfig, SIZES } from './constants';
import useSlidingIndicator from './hooks/useSlidingIndicator';
import useTabsMeasurement from './hooks/useTabsMeasurement';
import useTabsScroll from './hooks/useTabsScroll';
import TabsContent from './TabsContent';
import TabsHeader from './TabsHeader';
import { getBorderRadiusClasses } from './utils';

export { DEFAULT_SIZE, SIZES };

/**
 * @typedef {Object} TabItemData
 * @property {string|React.ReactNode} title - Tab title
 * @property {string|Object} [url] - Optional URL for link tab
 * @property {boolean} [target] - Open in new tab
 * @property {boolean} [disabled] - Disabled state
 */

/**
 * @typedef {Object} TabsProviderProps
 * @property {TabItemData[]} tabData - Tab configuration (required)
 * @property {boolean} [segmented=false] - Segmented tab style
 * @property {number} [activeTab=0] - Active tab index
 * @property {(tab: TabItemData, index: number) => void} [handleSelect] - Tab select handler
 * @property {boolean} [hasStickyHeader=false] - Enable sticky header
 * @property {string} [className=''] - Header class name
 * @property {string} [childElemClassName=''] - Tab item class name
 * @property {string} [parentClassName=''] - Parent container class name
 * @property {boolean} [bordered=true] - Show border
 * @property {React.ReactNode} [children=null] - Tab content
 * @property {(tab: TabItemData, index: number) => boolean} [handleBeforeTabSelect] - Before select handler
 * @property {boolean} [isSecondaryTab=false] - Secondary tab style
 * @property {boolean} [isPillTab=false] - Pill tab style
 * @property {number} [pillTabVariant=1] - Pill variant
 * @property {string} [activeChildClassName=''] - Active tab class name
 * @property {boolean} [animate=true] - Enable animation
 * @property {{ isMobile?: boolean }} [client={}] - Client properties
 * @property {Object} [stickyProps={}] - Sticky component props
 * @property {'sm'|'md'} [size] - Tab size
 * @property {() => void} [onMount] - Mount callback
 */

/**
 * TabsProvider - Main tabs container with scroll, navigation, and content.
 * @type {React.FC<TabsProviderProps>}
 */
const TabsProvider = props => {
    const {
        tabData = EMPTY_ARRAY,
        segmented = false,
        bordered = true,
        activeTab = 0,
        handleSelect = EMPTY_FUNCTION,
        handleBeforeTabSelect = DEFAULT_BOOL_FUNCTION,
        hasStickyHeader = false,
        stickyProps = EMPTY_OBJECT,
        className = '',
        childElemClassName = '',
        parentClassName = '',
        isSecondaryTab = false,
        isPillTab = false,
        pillTabVariant = 1,
        activeChildClassName = '',
        animate = true,
        size = DEFAULT_SIZE,
        children = null,
        onMount = EMPTY_FUNCTION,
        client = EMPTY_OBJECT,
        ref,
    } = props;

    const { isMobile = false } = client;
    const isPrimaryTab = !(isSecondaryTab || segmented || isPillTab);

    const { measurements, setTabRef, containerRef } = useTabsMeasurement({
        isPillTab,
        size,
        segmented,
        bordered,
        isPrimaryTab,
        tabCount: tabData.length,
    });

    const { tabWidths, tabWidth, tabContentWidth } = measurements;

    const { translateX, showLeftNav, showRightNav, scrollToActiveTab, updateNavVisibility, navigate } = useTabsScroll({
        tabWidths,
        tabWidth,
        tabContentWidth,
        activeTab,
        isPrimaryTab,
        isMobile,
    });

    const { indicatorLeft, indicatorWidth } = useSlidingIndicator({
        tabWidths,
        activeTab,
        translateX,
        tabDataLength: tabData.length,
    });

    useEffect(() => {
        onMount();
    }, []);

    useEffect(() => {
        if (tabWidths.length && tabWidth > 0) {
            if (!isMobile) updateNavVisibility();
            scrollToActiveTab(containerRef);
        }
    }, [tabWidths, tabWidth, tabContentWidth, segmented, bordered, isMobile, updateNavVisibility]);

    const onNavigateLeft = useCallback(() => navigate('ltr'), [navigate]);
    const onNavigateRight = useCallback(() => navigate('rtl'), [navigate]);

    const handleTabSelect = useCallback(
        (tab, index) => {
            const allowTabChange = handleBeforeTabSelect(tab, index);
            if (!allowTabChange) return;

            if (tab.url) {
                openNewWindow(`${window.location.origin}${tab.url}`, tab.target ? '_blank' : '_self');
            }
            handleSelect(tab, index);
        },
        [handleBeforeTabSelect, handleSelect],
    );

    const mainClassName = useMemo(() => {
        if (segmented) {
            return `${
                !bordered ? 'comp-tab-segmented-without-border' : 'comp-tab--segmented txn--position-relative'
            } comp-tab--segmented--size-${size} ${getBorderRadiusClasses(size)} txn--overflow-hidden`;
        }
        if (isPillTab) {
            return `comp-tab--pills ${
                pillTabVariantConfig[pillTabVariant]?.classNames || ''
            } txn--border-clear comp-tab--pills--size-${size}`;
        }
        return !isSecondaryTab ? 'comp-tab--primary' : 'comp-tab--secondary';
    }, [segmented, bordered, size, isPillTab, pillTabVariant, isSecondaryTab]);

    const tabsHeader = (
        <TabsHeader
            tabData={tabData}
            activeTab={activeTab}
            segmented={segmented}
            isSecondaryTab={isSecondaryTab}
            className={className}
            childElemClassName={childElemClassName}
            client={client}
            bordered={bordered}
            activeChildClassName={activeChildClassName}
            animate={animate}
            size={size}
            mainClassName={mainClassName}
            containerRef={containerRef}
            setTabRef={setTabRef}
            showLeftNav={showLeftNav}
            showRightNav={showRightNav}
            translateX={translateX}
            indicatorLeft={indicatorLeft}
            indicatorWidth={indicatorWidth}
            onSelect={handleTabSelect}
            onNavigateLeft={onNavigateLeft}
            onNavigateRight={onNavigateRight}>
            {children}
        </TabsHeader>
    );

    return (
        <div
            ref={ref}
            className={clsx('comp-tab', parentClassName)}
            style={hasStickyHeader ? { position: 'relative' } : {}}>
            <div
                key="comp-tab-header"
                data-walk-through-id="tab-header"
                ref={!isMobile ? containerRef : undefined}
                name="comp-tab-header"
                className="comp-tab__header-element"
                style={!isMobile ? { overflow: 'hidden' } : {}}>
                {hasStickyHeader ? <StickyComponent {...stickyProps}>{tabsHeader}</StickyComponent> : tabsHeader}
            </div>
            <div
                data-walk-through-id="tab-content"
                className="comp-tab-content"
                name="comp-tab-content"
                key={activeTab}>
                <TabsContent activeTab={activeTab}>{children}</TabsContent>
            </div>
        </div>
    );
};

/**
 * Tabs wrapper with ClientProperties.
 * @type {React.FC<TabsProviderProps>}
 */
const WrappedComponentWithRef = props => (
    <ClientProperties>
        <TabsProvider {...props} />
    </ClientProperties>
);

export default WrappedComponentWithRef;
