import throttle from 'lodash/throttle';
import PropTypes from 'prop-types';
import { PureComponent } from 'react';
import '../stylesheets/StickyComponent.scss';
import calcOffsetTop from './Utils/functions/CalcOffsetTop';
import DetectPassiveEvents from './Utils/functions/DetectPassiveEvents';

const PassiveSupport = DetectPassiveEvents.hasSupport ? { capture: false, passive: true } : false;

/**
 * @typedef {Object} StickyComponentProps
 * @property {number} [top=0] - Top position where component will stick (in pixels)
 * @property {'fixed' | 'absolute'} [position='fixed'] - CSS positioning type
 * @property {Object | Function} [getParentScrollContainer] - Function to get parent scroll container element
 * @property {string} [className=''] - Additional CSS class name
 * @property {string} [stickyClassName=''] - CSS class when stuck
 * @property {React.ReactElement} children - Child element to make sticky
 */

/**
 * Sticky Component - Don't Use On Pattern
 * @type {React.ComponentClass<StickyComponentProps>}
 */
export default class StickyComponent extends PureComponent {
    static propTypes = {
        top: PropTypes.number,
        /** Values: position is [fixed] by default, alternate value [absolute]
         * Condition: If giving [absolute] positioning,
         * please make sure immediate parent has an 'overflow' property
         * */
        position: PropTypes.oneOf(['fixed', 'absolute']),
        /**
         * Get parent scroll container element if parent is not window,
         * but some other element(Like content area of overlay)
         * This function should return a DOM node
         *
         * This function will only be considered if position is fixed
         * */
        getParentScrollContainer: PropTypes.oneOfType([PropTypes.object, PropTypes.func]),
        className: PropTypes.string,
        stickyClassName: PropTypes.string,
        children: PropTypes.element.isRequired,
    };

    static defaultProps = {
        className: '',
        stickyClassName: '',
        top: 0,
        position: 'fixed',
        getParentScrollContainer: null,
    };

    constructor(props) {
        super(props);

        this.state = { willStick: false };

        this.throttleScrollListener = throttle(this.onScroll, 10);
    }

    componentDidMount() {
        const { getParentScrollContainer: p, position } = this.props;
        const parentScrollContainer = typeof p === 'function' ? p() : null;
        /**
         * If position is absolute, listen for parent element scroll
         * else listen for parentScrollContainer or window
         * */
        this.scrollContainer = position === 'absolute' ? this.sticky.parentElement : parentScrollContainer || window;
        this.isWindowScroll = this.scrollContainer === window;

        this.scrollContainer.addEventListener('scroll', this.throttleScrollListener, PassiveSupport);

        // Initially update sticky position
        this.throttleScrollListener();
    }

    componentWillUnmount() {
        this.scrollContainer.removeEventListener('scroll', this.throttleScrollListener, PassiveSupport);
    }

    onScroll = () => {
        if (!this.sticky) {
            return;
        }

        const { position, top } = this.props;
        const { parentElement } = this.sticky;
        let pageOffset;
        let elementTop;

        if (position === 'fixed') {
            /**
             * Add parentScrollContainer(if available) offset top
             * */
            const prevTop = this.isWindowScroll ? 0 : this.scrollContainer.offsetTop;

            elementTop = calcOffsetTop(this.sticky);
            pageOffset = prevTop + this.scrollContainer[this.isWindowScroll ? 'pageYOffset' : 'scrollTop'] + top;
        } else {
            pageOffset = parentElement.scrollTop;

            /**
             * In parent element:
             *  Position is not available: stick element absolute to some relative item above
             *  Position is available: stick relative to parent element and translate on scroll
             * */
            if (parentElement.style.position === '') {
                elementTop = calcOffsetTop(this.sticky) - calcOffsetTop(parentElement) - top;
            } else {
                elementTop = this.sticky.offsetTop - top;
                if (pageOffset >= elementTop) {
                    const transform = `translateY(${parentElement.scrollTop + top - parentElement.offsetTop}px)`;
                    this.sticky.children[0].style.transform = transform;
                }
            }
        }

        this.setState({
            willStick: pageOffset >= elementTop,
        });
    };

    getStyle(top) {
        if (!this.sticky) {
            return {};
        }

        const { offsetWidth: width, parentElement } = this.sticky;
        const { position } = this.props;
        const { willStick } = this.state;

        if (!willStick) {
            return { width };
        }
        if (position === 'absolute') {
            /**
             * In parent element:
             *  Position is not available: add parent offset top and provided top
             *  Position is available: Just consider provided top
             * */
            if (parentElement.style.position === '') {
                return { width, top: top + parentElement.offsetTop };
            }
            return { width, top };
        }
        /**
         * Add parentScrollContainer(if available) offset top
         * */
        const prevTop = this.isWindowScroll ? 0 : this.scrollContainer.offsetTop;
        return { width, top: prevTop + top };
    }

    render() {
        const { top, position, className, children, stickyClassName } = this.props;
        const { willStick } = this.state;

        const sClassName = `${className} ${
            position === 'fixed' ? 'container--fixed-position' : 'container--absolute-position'
        } ${willStick ? `container--will-stick ${stickyClassName}` : 'container--will-not-stick'}`;

        return (
            <div
                style={{
                    height: (willStick && this.sticky.offsetHeight) || 'auto',
                }}
                ref={c => {
                    this.sticky = c;
                }}>
                <div className={sClassName} style={this.getStyle(top)}>
                    {children}
                </div>
            </div>
        );
    }
}
