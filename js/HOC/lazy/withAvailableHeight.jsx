import { createRef, Component } from 'react';
import throttle from 'lodash/throttle';

/**
 * Provide available height for component to display on screen
 * Also, update the height when window resizes
 *
 * @example withAvailableHeight(<Demo />, { bottomPadding: 15 });
 *
 * @function
 * @param {Object} Child Child component
 * @param {Object} [bottomPadding=10] Options for available height calculation
 *
 * @returns {Object} Wrapped component with `availableHeight` prop
 * */
function withAvailableHeight(Child, { bottomPadding = 10 } = {}) {
    class availableHeight extends Component {
        state = { height: null };

        nodeRef = createRef();

        componentDidMount() {
            window.addEventListener('resize', this.onResize);
            this.recalculateBounds();
        }

        componentWillUnmount() {
            window.removeEventListener('resize', this.onResize);
        }

        onResize = throttle(() => this.recalculateBounds(), 50);

        recalculateBounds = () => {
            const { current: node } = this.nodeRef;
            const { top = 0 } = (node && node.getBoundingClientRect()) || {};
            const windowHeight = window.innerHeight;
            const height = top > windowHeight || top < 0 ? 0 : windowHeight - top;

            this.setState({ height: height - bottomPadding });
        };

        render() {
            const { height } = this.state;
            return (
                <div ref={this.nodeRef}>
                    {height !== null ? <Child {...this.props} availableHeight={height} /> : null}
                </div>
            );
        }
    }

    return availableHeight;
}

export default withAvailableHeight;
