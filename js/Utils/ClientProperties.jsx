import { getClientProperties } from '@tracxn/utils/build/es/browser';
import debounce from 'lodash/debounce';
import PropTypes from 'prop-types';
import { cloneElement, PureComponent } from 'react';

/**
 * @typedef {Object} ClientPropertiesProps
 * @property {React.ReactNode} [children] - Child element to receive client properties as props
 */

/**
 * Client properties - Don't Use On Pattern
 * @type {React.ComponentClass<ClientPropertiesProps>}
 */
export default class ClientProperties extends PureComponent {
    static propTypes = {
        children: PropTypes.node,
    };

    static defaultProps = {
        children: null,
    };

    state = {
        client: {},
    };

    componentDidMount() {
        this.setState({
            client: getClientProperties(),
        });
        window.addEventListener('resize', this.getClientProperties);
    }

    componentWillUnmount() {
        window.removeEventListener('resize', this.getClientProperties);
        this.unMounted = true;
    }

    getClientProperties = debounce(() => {
        if (!this.unMounted) {
            this.setState({ client: getClientProperties() });
        }
    }, 500);

    render() {
        const { client = {} } = this.state;
        const { children } = this.props;

        return cloneElement(children, { client });
    }
}
