import { useEffect, useState } from 'react';
import AnimateHeight from 'react-animate-height';

/**
 * @typedef {Object} AnimateHeightComponentProps
 * @property {React.ReactNode} children - Content to animate
 * @property {number | 'auto'} [to='auto'] - Target height
 * @property {number} [from=0] - Initial height
 * @property {number} [duration=500] - Animation duration in ms
 */

/**
 * AnimateHeight component wrapper
 * @type {React.FC<AnimateHeightComponentProps>}
 */
function AnimateHeightComponent({ children, to = 'auto', from = 0, duration = 500, ...rest }) {
    const [height, setHeight] = useState(from);

    useEffect(() => {
        setHeight(to);
    }, [to]);

    return (
        <AnimateHeight {...rest} duration={duration} height={height}>
            {children}
        </AnimateHeight>
    );
}

export default AnimateHeightComponent;
