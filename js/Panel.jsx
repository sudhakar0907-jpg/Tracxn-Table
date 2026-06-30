import { colors } from '@tracxn/pattern-base-variables';
import { memo, useCallback, useEffect, useState } from 'react';
import { EMPTY_FUNCTION, EMPTY_OBJECT } from '../constant';
import useStateWithCallback from '../hooks/useStateWithCallback';
import '../stylesheets/Panel.scss';
import AnimateHeight from './AnimateHeight/AnimateHeight';
import { borderCorners, borderTypesConfig, defaultBorderType } from './Utils/constants';
import getBorderRadius from './Utils/functions/getBorderRadius';

/**
 * @typedef {Object} PanelBorderRadius
 * @property {'default' | 'squared' | 'rounded' | 'rounded-2' | 'rounded-4' | 'rounded-6' | 'rounded-8'} [type] - Border radius type
 * @property {Array<'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'>} [corners] - Corners to apply border radius
 */

/**
 * @typedef {Object} PanelProps
 * @property {string} [className] - Additional CSS classes
 * @property {'sm' | 'md' | 'lg'} [size='md'] - Panel size affecting padding
 * @property {boolean} [slim=false] - Remove default padding
 * @property {boolean} [controlled=false] - Control collapse state externally
 * @property {boolean} [optimize=false] - Optimize rendering for collapsed state
 * @property {(collapsed: boolean) => void} [onCollapseToggle] - Callback when panel is collapsed/expanded
 * @property {boolean} [collapsible=false] - Enable collapse/expand functionality
 * @property {boolean} [collapsed=false] - Initial collapse state
 * @property {boolean} [leftCollapsible=false] - Show collapse icon on left side
 * @property {boolean} [responsive=false] - Stack header and options on mobile
 * @property {number} [titleDesktopFlex=2] - Flex value for title on desktop
 * @property {number} [titleMobileFlex=2] - Flex value for title on mobile
 * @property {number} [optionsDesktopFlex=1] - Flex value for options on desktop
 * @property {number} [optionsMobileFlex=1] - Flex value for options on mobile
 * @property {React.ReactNode} [header] - Header content
 * @property {React.ReactNode} [options] - Right-side header options/actions
 * @property {React.ReactNode} [footer] - Footer content
 * @property {boolean} [shadowed=true] - Apply box shadow
 * @property {boolean} [line=true] - Show header border line
 * @property {boolean} [bordered=false] - Apply border around panel
 * @property {boolean} [overrideHeaderClick=false] - Prevent header click from toggling collapse
 * @property {boolean} [overrideOptions=false] - Custom options behavior
 * @property {boolean} [compact=false] - Reduce padding for compact layout
 * @property {string} [headerClassName] - CSS class for header
 * @property {React.ReactNode} [children] - Panel body content
 * @property {string} [keyProp] - Unique key for panel
 * @property {boolean} [shorterLine=false] - Shorter header border line
 * @property {string} [name] - Panel name identifier
 * @property {boolean} [addHoverEffect=false] - Add hover effect to panel
 * @property {PanelBorderRadius} [borderRadius] - Border radius configuration
 */

/**
 * Panel component - Collapsible container with header, body, and footer sections
 * @type {React.MemoExoticComponent<React.FC<PanelProps>>}
 */
const Panel = props => {
    let { options = '', className = '' } = props;
    const {
        size = 'md',
        controlled = false,
        optimize = false,
        onCollapseToggle = EMPTY_FUNCTION,
        collapsible = false,
        collapsed: propCollapsed = false,
        leftCollapsible = false,
        slim = false,
        responsive = false,
        titleDesktopFlex = 2,
        titleMobileFlex = 2,
        optionsDesktopFlex = 1,
        optionsMobileFlex = 1,
        header = '',
        footer = '',
        shadowed = true,
        line = true,
        bordered = false,
        overrideHeaderClick = false,
        overrideOptions = false,
        compact = false,
        headerClassName = '',
        children = null,
        keyProp = '',
        shorterLine = false,
        name = '',
        addHoverEffect = false,
        borderRadius: { type = defaultBorderType, corners = borderCorners } = EMPTY_OBJECT,
    } = props;

    const [collapsed, setCollapsed] = useStateWithCallback(propCollapsed);
    const [clear, setClear] = useState(optimize && propCollapsed);
    const [isMobile, setMobile] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    const handleMobileView = useCallback(query => setMobile(query.matches), []);
    const onHeaderClick = useCallback(
        () =>
            setCollapsed(!collapsed, updatedValue => {
                onCollapseToggle(updatedValue);
            }),
        [onCollapseToggle, collapsed],
    );

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (controlled) {
            setCollapsed(propCollapsed);
        }
    }, [controlled, propCollapsed]);

    useEffect(() => {
        let mediaqueryMobile;
        if (window.matchMedia) {
            mediaqueryMobile = window.matchMedia('(max-width: 767px)');
            // Add media change listener
            mediaqueryMobile.addListener(handleMobileView);
            setMobile(mediaqueryMobile.matches);
        }

        return () => mediaqueryMobile && mediaqueryMobile.removeListener(handleMobileView);
    }, [handleMobileView]);

    useEffect(() => {
        let optimizeTimeout;
        if (optimize) {
            optimizeTimeout = setTimeout(() => {
                setClear(collapsed);
            }, 500);
        }

        return () => optimizeTimeout && clearTimeout(optimizeTimeout);
    }, [collapsed, optimize]);

    let lineClasses = line ? '' : 'comp-txn-panel--no-border';

    if (shorterLine) {
        lineClasses = `comp-txn-panel--no-border txn--position-relative shorter-line`;
    }

    className += ` comp-txn-panel${(slim && ' comp-txn-panel--slim') || ` comp-txn-panel--size-${size}`}${
        (!shadowed && ' comp-txn-panel--no-shadow') || ''
    }${(compact && ' comp-txn-panel--compact') || ''}${(collapsed && ' comp-txn-panel--collapsed') || ''}${
        (responsive && ' comp-txn-panel--responsive') || ''
    }${(bordered && ' comp-txn-panel--bordered txn--border-radius') || ''}${getBorderRadius({
        corners,
        type,
        borderTypesConfig,
        defaultBorderType,
    })}`;

    /**
     * Either Header or Footer required for Panel
     */
    if (!header && !footer) {
        // eslint-disable-next-line
        console.error('Either Header or Footer is required for Panel component to render');
        return null;
    }

    if (collapsible && !options) {
        // Standard Collapse styles
        options = (
            <div className="comp-txn-panel__accordion-button">
                <svg
                    className={(collapsed && ' ') || 'collapsed'}
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24">
                    <path fill={colors.mineShaft} d="M7.406 7.828l4.594 4.594 4.594-4.594 1.406 1.406-6 6-6-6z" />
                </svg>
            </div>
        );
    }

    const panelStyle = {
        order: collapsible && leftCollapsible ? -1 : 0,
    };
    if (collapsible && leftCollapsible) {
        panelStyle.flex = 0;
    } else if (isMobile) {
        panelStyle.flex = optionsMobileFlex;
    } else {
        panelStyle.flex = optionsDesktopFlex;
    }

    const accessibilityOptions =
        collapsible && !overrideHeaderClick
            ? {
                  role: 'button',
                  tabIndex: 0,
                  onKeyPress: e => {
                      if (e.which === 13) {
                          onHeaderClick();
                      }
                  },
                  onClick: onHeaderClick,
              }
            : {};

    return (
        <div className={className} key={keyProp} name={name}>
            {header || options ? (
                <div
                    key="comp-txn-panel__header"
                    className={`comp-txn-panel__header ${
                        collapsible && addHoverEffect ? 'comp-txn-panel__header--hover' : ''
                    } ${headerClassName} ${collapsible ? 'comp-txn-panel__header-collapsible' : ''} ${
                        !overrideHeaderClick ? ' comp-txn-panel__header-collapsible--enable-pointer ' : ''
                    }`}
                    {...accessibilityOptions}>
                    {header ? (
                        <div
                            className="comp-txn-panel__title"
                            style={{ flex: isMobile ? titleMobileFlex : titleDesktopFlex }}>
                            {header}
                        </div>
                    ) : null}
                    {options && !overrideOptions ? (
                        <div
                            className={`comp-txn-panel__title-options${
                                collapsible && leftCollapsible ? ' txn--margin-right-4' : ''
                            }`}
                            style={panelStyle}>
                            {options}
                        </div>
                    ) : null}
                </div>
            ) : null}
            {collapsible ? (
                <AnimateHeight
                    className={`comp-txn-panel__body-collapse  ${lineClasses}`}
                    from={isMounted || collapsed ? 0 : 'auto'}
                    to={collapsed ? 0 : 'auto'}
                    onAnimationEnd={isMounted ? () => setIsMounted(false) : null}>
                    <div>
                        {collapsed && clear ? null : (
                            <div className="comp-txn-panel__body-collapse-container">{children}</div>
                        )}
                    </div>
                </AnimateHeight>
            ) : (
                <div key="comp-txn-panel__body" className={`comp-txn-panel__body ${lineClasses}`}>
                    {children}
                </div>
            )}
            {footer ? (
                <div key="comp-txn-panel__footer" className={`comp-txn-panel__footer  ${lineClasses}`}>
                    {footer}
                </div>
            ) : null}
        </div>
    );
};

export default memo(Panel);
