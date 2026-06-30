import TooltipV2 from '../../TooltipV2';

/**
 * Tooltip HOC
 *
 * Pass overlayContent or entire Tooltip props as param
 *
 * @example
 *    this.Wrapped = withToolTip(Component, 'Hello'); // In constructor
 *    this.Wrapped = withToolTip(Component, { overlayContent: 'Hello', placement: 'top' }); // In constructor
 *
 *    const { Wrapped } = this; // In render
 *    return <Wrapped /> // In render
 *
 * @function
 * @param {Object} Child Child component
 * @param {String | Object} overlayContent Overlay display string or Object of `Tooltip` component props
 *
 * @returns {Object} Wrapped component with Tooltip feature(Displays provided tooltip on hover)
 * */
const withToolTip = (WrappedComponent, overlayContent) => {
    const ToolTipWrapper = props => (
        <TooltipV2 {...(typeof overlayContent === 'string' ? { overlayContent } : overlayContent)}>
            <span>
                <WrappedComponent {...props} />
            </span>
        </TooltipV2>
    );

    return ToolTipWrapper;
};

export default withToolTip;
