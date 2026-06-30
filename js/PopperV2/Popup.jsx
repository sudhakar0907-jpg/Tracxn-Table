import { FloatingArrow, FloatingPortal } from '@floating-ui/react';
import clsx from '../Utils/functions/clsx';
import { usePopperContext } from './PopperContext';

/**
 * @typedef {Object} PopperV2PopupProps
 * @property {React.ReactNode | ((api: { opened: boolean, open: () => void, close: () => void, toggle: () => void }) => React.ReactNode)} children
 * @property {string} [className=''] - Additional CSS class name
 * @property {HTMLElement | null} [portalRoot=null] - Optional portal container element for rendering the popup
 */

/**
 * Popup component - Renders the floating content in a portal
 * Includes automatic positioning, styling, and optional arrow
 * @type {React.FC<PopperV2PopupProps>}
 */
const Popup = ({ children, className = '', portalRoot = null, ...rest }) => {
    const { opened, refs, floatingStyles, getFloatingProps, withArrow, arrowRef, context, width, zIndex, slim, api } =
        usePopperContext();

    if (!opened) return null;

    // Base styles for popup container
    const style = {
        ...floatingStyles,
        boxShadow:
            '0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12), 0 5px 5px -3px rgba(0, 0, 0, 0.2)',
        zIndex,
        width,
    };

    return (
        <FloatingPortal root={portalRoot || undefined}>
            <div
                {...rest}
                ref={refs.setFloating}
                className={clsx(
                    'comp--popper__popup',
                    'txn--background-color-white txn--border-radius-smd',
                    !slim && 'txn--padding',
                    className,
                )}
                style={style}
                {...getFloatingProps()}>
                {withArrow && <FloatingArrow ref={arrowRef} context={context} fill="#fff" tipRadius={2} />}
                {typeof children === 'function' ? children(api) : children}
            </div>
        </FloatingPortal>
    );
};

export default Popup;
