import clsx from '../Utils/functions/clsx';

/**
 * @typedef {Object} TabsScrollerProps
 * @property {boolean} [isMobile=false] - Mobile layout
 * @property {boolean} [showLeftNav=false] - Show left nav arrow
 * @property {boolean} [showRightNav=false] - Show right nav arrow
 * @property {number} [translateX=0] - Translate X for scroll
 * @property {boolean} [animate=true] - Enable animation
 * @property {() => void} onNavigateLeft - Left nav handler (required)
 * @property {() => void} onNavigateRight - Right nav handler (required)
 * @property {React.ReactNode} [slidingIndicator=null] - Sliding indicator element
 * @property {React.ReactNode} children - Tab list content (required)
 */

/**
 * Renders left/right navigation arrows, sliding indicator, and the scrollable tab list with translate.
 * Indicator must render BEFORE the translate div so tab text stacks above it.
 * @type {React.FC<TabsScrollerProps>}
 */
function TabsScroller({
    isMobile = false,
    showLeftNav = false,
    showRightNav = false,
    translateX = 0,
    animate = true,
    onNavigateLeft,
    onNavigateRight,
    slidingIndicator = null,
    children,
}) {
    return (
        <>
            {!isMobile && showLeftNav && (
                <span
                    label="Left Navigation"
                    className="comp-tab__navigation comp-tab__navigation--left txn--display-inline-flex-row txn--flex-align-center txn--flex-justify-center"
                    role="button"
                    tabIndex={0}
                    name="comp-tab-navigation-left"
                    onKeyDown={e => {
                        if (e.key === 'Enter') onNavigateLeft();
                    }}
                    onClick={onNavigateLeft}>
                    <i className="fa fa-caret-left" />
                </span>
            )}
            {!isMobile && showRightNav && (
                <span
                    label="Right Navigation"
                    className="comp-tab__navigation comp-tab__navigation--right txn--display-inline-flex-row txn--flex-align-center txn--flex-justify-center"
                    role="button"
                    tabIndex={0}
                    name="comp-tab-navigation-right"
                    onKeyDown={e => {
                        if (e.key === 'Enter') onNavigateRight();
                    }}
                    onClick={onNavigateRight}>
                    <i className="fa fa-caret-right" />
                </span>
            )}
            {slidingIndicator}
            <div
                className={clsx(animate && 'comp-tabs--translate-div')}
                style={{ transform: `translate3d(${translateX}px, 0px, 0px)` }}>
                {children}
            </div>
        </>
    );
}

export default TabsScroller;
