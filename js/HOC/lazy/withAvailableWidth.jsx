import { withContentRect } from 'react-measure';

/**
 * Provide available width to a component
 * Also, update the width when width of the dom node changes
 *
 * @example withAvailableWidth(<Demo />);
 *
 * @function
 * @template P
 * @param {React.ComponentType<P & { availableWidth?: number }>} Component Child component
 * @returns {React.ComponentType<Omit<P, 'availableWidth'> & { availableWidth?: number }>} Wrapped component with `availableWidth` prop
 */
function withAvailableWidth(Component) {
    return withContentRect('offset')(props => {
        const {
            measureRef,
            measure,
            contentRect: { offset: { width } = {} } = {},
            availableWidth: aw,
            ...rest
        } = props;
        const availableWidth = aw || width;

        return (
            <div ref={measureRef}>
                {availableWidth !== undefined ? <Component {...rest} availableWidth={availableWidth} /> : null}
            </div>
        );
    });
}

export default withAvailableWidth;
