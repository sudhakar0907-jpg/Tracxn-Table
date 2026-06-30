import {
    arrow,
    autoUpdate,
    flip,
    offset,
    shift,
    size,
    useClick,
    useDismiss,
    useFloating,
    useInteractions,
    useRole,
} from '@floating-ui/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Z_INDEX_POPPER } from '../../constant';
import { PopperContext } from './PopperContext';

/**
 * @typedef {Object} PopperV2ManagerProps
 * @property {React.ReactNode} children - PopperV2 children
 * @property {'click' | 'hover' | 'manual'} [interaction='click'] - Interaction mode
 * @property {boolean} [defaultOpened=false] - Default open state
 * @property {(opened: boolean) => void} [onToggle] - Toggle callback
 * @property {(opened: boolean) => boolean | Promise<boolean>} [onBeforeToggle] - Before toggle hook
 * @property {string} [placement='bottom'] - Placement
 * @property {'fixed' | 'absolute'} [strategy='fixed'] - Position strategy
 * @property {number} [offset=6] - Main axis offset
 * @property {number} [crossOffset=0] - Cross axis offset
 * @property {number} [width=200] - Popup width
 * @property {boolean} [matchReferenceWidth=false] - Match reference width
 * @property {boolean} [withArrow=true] - Show arrow
 * @property {number} [zIndex=Z_INDEX_POPPER] - Z-index
 * @property {boolean} [slim=false] - Remove padding
 * @property {boolean} [closeOnClickOutside=true] - Close on outside click
 * @property {boolean} [hideOnScroll=true] - Hide on scroll
 * @property {boolean} [disabled=false] - Disable popper
 */

/**
 * Manager component - Core orchestrator for PopperV2 popover system
 * Manages state, positioning, interactions, and provides context to children
 * @type {React.FC<PopperV2ManagerProps>}
 */
const Manager = ({
    children,
    // Interaction & State
    interaction = 'click',
    defaultOpened = false,
    onToggle,
    onBeforeToggle,
    // Positioning
    placement = 'bottom',
    strategy = 'fixed',
    offset: offsetValue = 6,
    crossOffset = 0,
    // Sizing
    width = 200,
    matchReferenceWidth = false,
    // Visual
    withArrow = true,
    zIndex = Z_INDEX_POPPER,
    slim = false,
    // Dismiss Behaviors
    closeOnClickOutside = true,
    hideOnScroll = true,
    disabled = false,
}) => {
    // Uncontrolled State
    const [opened, setOpenedInternal] = useState(!disabled && defaultOpened);

    useEffect(() => {
        if (disabled && opened) {
            setOpenedInternal(false);
        }
    }, [disabled, opened]);

    const arrowRef = useRef(null);

    // State setter with async validation support, but synchronous signature for Floating UI
    const setOpened = useCallback(
        value => {
            if (disabled) return;
            if (!onBeforeToggle) {
                setOpenedInternal(value);
                onToggle?.(value);
                return;
            }

            Promise.resolve(onBeforeToggle(value))
                .then(shouldToggle => {
                    if (shouldToggle === false) return;
                    setOpenedInternal(value);
                    onToggle?.(value);
                })
                .catch(() => {
                    /* silently ignore validation errors */
                });
        },
        [onBeforeToggle, onToggle, disabled],
    );

    // Floating UI Setup
    const { refs, floatingStyles, context } = useFloating({
        open: opened,
        onOpenChange: setOpened,
        placement,
        strategy,
        middleware: [
            // Main axis offset (with arrow spacing if enabled)
            offset({ mainAxis: offsetValue + (withArrow ? 7 : 0), crossAxis: crossOffset }),
            // Auto-flip when constrained by viewport
            flip({ padding: 6 }),
            // Keep within viewport
            shift({ padding: 6 }),
            // Match reference width if requested
            matchReferenceWidth &&
                size({
                    apply({ rects, elements }) {
                        Object.assign(elements.floating.style, {
                            width: `${Math.max(matchReferenceWidth, rects.reference.width)}px`,
                        });
                    },
                }),
            // Arrow positioning
            withArrow && arrow({ element: arrowRef, padding: 6 }),
        ].filter(Boolean),
        whileElementsMounted: autoUpdate,
    });

    // Interaction: Click
    const click = useClick(context, {
        enabled: interaction === 'click' && !disabled,
    });

    // Interaction: Dismiss (outside click, ESC key)
    const dismiss = useDismiss(context, {
        enabled: true,
        escapeKey: true, // Always enable ESC key
        outsidePress: closeOnClickOutside,
    });

    // Accessibility: Role
    const role = useRole(context);

    const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);

    // Dismiss on scroll
    useEffect(() => {
        if (!hideOnScroll || !opened) return undefined;

        const onScroll = event => {
            // Don't close if scrolling inside the floating element itself
            if (refs.floating.current && refs.floating.current.contains(event.target)) {
                return;
            }
            setOpened(false);
        };

        window.addEventListener('scroll', onScroll, {
            capture: true,
            passive: true,
        });

        return () => {
            window.removeEventListener('scroll', onScroll, { capture: true });
        };
    }, [hideOnScroll, opened, setOpened, refs.floating]);

    // API for programmatic control
    const api = useMemo(
        () => ({
            opened,
            open: () => setOpened(true),
            close: () => setOpened(false),
            toggle: () => setOpened(prev => !prev),
        }),
        [opened, setOpened],
    );

    // Context value
    const value = useMemo(
        () => ({
            api,
            opened,
            refs,
            floatingStyles,
            context,
            getReferenceProps,
            getFloatingProps,
            withArrow,
            arrowRef,
            width,
            zIndex,
            slim,
            disabled,
        }),
        [
            api,
            opened,
            refs,
            floatingStyles,
            context,
            getReferenceProps,
            getFloatingProps,
            withArrow,
            arrowRef,
            width,
            zIndex,
            slim,
            disabled,
        ],
    );

    return <PopperContext.Provider value={value}>{children}</PopperContext.Provider>;
};

export default Manager;
