import { cloneElement, isValidElement } from 'react';
import { usePopperContext } from './PopperContext';

/**
 * @typedef {Object} PopperV2ReferenceProps
 * @property {React.ReactNode | ((api: { opened: boolean, open: () => void, close: () => void, toggle: () => void }) => React.ReactNode)} children
 */

/**
 * Reference component - Wraps the trigger element for the popover
 * Supports both element wrapping and render props for programmatic control
 * @type {React.FC<PopperV2ReferenceProps>}
 */
const Reference = ({ children, ...rest }) => {
    const { refs, getReferenceProps, api, disabled } = usePopperContext();

    // If an element is provided, clone it and inject props
    if (isValidElement(children)) {
        return cloneElement(children, { ref: refs.setReference, ...getReferenceProps(), disabled });
    }

    // Support render props for programmatic control
    const content = typeof children === 'function' ? children(api) : children;

    // Default: wrap in span with inline-block to ensure proper dimensions
    return (
        <span
            className="txn--display-inline-block"
            disabled={disabled}
            {...rest}
            ref={refs.setReference}
            {...getReferenceProps()}>
            {content}
        </span>
    );
};

export default Reference;
