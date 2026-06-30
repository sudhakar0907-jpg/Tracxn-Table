import PropTypes from 'prop-types';
import { Component } from 'react';
import { withAvailableHeight } from '../../../HOC';

/**
 * @typedef {import('../../GridTable').GridTableV2Props & {
 *   fillAvailableHeightBottomPadding?: number
 * }} WithFillAvailableHeightCheckProps
 */

/**
 * Provide available width to a component
 * Also, update the width when width of the dom node changes
 * @param {React.ComponentType<WithFillAvailableHeightCheckProps>} Child - Component to wrap
 * @returns {React.ComponentType<WithFillAvailableHeightCheckProps>} Enhanced component
 */
function withFillAvailableHeightCheck(Child) {
    class fillAvailableHeightCheck extends Component {
        constructor(props) {
            super(props);
            const { fillAvailableHeight = false, fillAvailableHeightBottomPadding } = props;

            if (fillAvailableHeight) {
                this.TargetComponent = withAvailableHeight(Child, fillAvailableHeightBottomPadding);
            }
        }

        render() {
            const { TargetComponent = Child } = this;
            return <TargetComponent {...this.props} />;
        }
    }

    fillAvailableHeightCheck.propTypes = {
        fillAvailableHeight: PropTypes.bool,
        fillAvailableHeightBottomPadding: PropTypes.number,
    };

    fillAvailableHeightCheck.defaultProps = {
        fillAvailableHeight: false,
        fillAvailableHeightBottomPadding: 10,
    };

    return fillAvailableHeightCheck;
}

export default withFillAvailableHeightCheck;
