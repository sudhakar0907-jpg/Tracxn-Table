import {
    TooltipArrow,
    TooltipContent,
    Portal as TooltipPortal,
    TooltipProvider,
    Root as TooltipRoot,
    TooltipTrigger,
} from '@radix-ui/react-tooltip';
import { cloneElement, useEffect, useState } from 'react';
import { EMPTY_OBJECT, Z_INDEX_POPPER } from '../constant';
import '../stylesheets/Tooltip.scss';
import ClientProperties from './Utils/ClientProperties';
import clsx from './Utils/functions/clsx';

/**
 * @typedef {Object} TooltipV2Props
 * @property {React.ReactNode} [overlayContent] - The text inside the overlay, can be a html element
 * @property {string} [id] - ID of the tooltip element
 * @property {'top' | 'bottom' | 'left' | 'right' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end' | 'left-start' | 'left-end' | 'right-start' | 'right-end'} [placement] - Overlay placement position
 * @property {string} [className] - Additional CSS class
 * @property {React.ReactNode} children - Trigger element
 * @property {Object} [client] - Client properties
 * @property {boolean} [defaultOpen] - Default open state
 */

/**
 * Tooltip component internal implementation
 * @type {React.FC<TooltipV2Props & {client?: {isMobile?: boolean}}>}
 */
function TooltipComponent(props) {
    const {
        placement = 'bottom',
        id = '',
        overlayContent = '',
        children,
        className = '',
        client: { isMobile = false } = EMPTY_OBJECT,
        defaultOpen = false,
    } = props;

    const [open, setOpen] = useState(defaultOpen);

    const tooltipId = id ? `t${id}` : undefined;

    // support older placements like left-start, top-end etc
    const position =
        placement && placement.includes('-')
            ? { side: placement.split('-')[0], align: placement.split('-')[1] }
            : { side: placement };

    useEffect(() => {
        setOpen(defaultOpen);
    }, [defaultOpen]);

    useEffect(() => {
        // close tooltip on unmount
        return () => {
            setOpen(false);
        };
    }, []);

    if (isMobile) return children;

    return (
        <TooltipProvider>
            <TooltipRoot delayDuration={0} open={open} onOpenChange={setOpen}>
                <TooltipTrigger asChild id={id}>
                    {tooltipId ? cloneElement(children, { id: tooltipId }) : children}
                </TooltipTrigger>
                {open ? (
                    <TooltipPortal>
                        <TooltipContent
                            className={clsx(
                                'txn--position-relative txn--border-radius-sm txn--text-color-white txn--text-center txn--text-caption txn--tooltip-content',
                                className,
                            )}
                            style={{ zIndex: Z_INDEX_POPPER }}
                            {...position}
                            sideOffset={5}>
                            {overlayContent}
                            <TooltipArrow />
                        </TooltipContent>
                    </TooltipPortal>
                ) : null}
            </TooltipRoot>
        </TooltipProvider>
    );
}

/**
 * Tooltip wrapper with ClientProperties
 * @type {React.FC<TooltipV2Props>}
 */
const Tooltip = props => (
    <ClientProperties>
        <TooltipComponent {...props} />
    </ClientProperties>
);

export default Tooltip;
