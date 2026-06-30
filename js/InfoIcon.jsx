import { isString } from '@tracxn/utils';
import PropTypes from 'prop-types';
import { isValidElement, PureComponent } from 'react';
import { EMPTY_FUNCTION } from '../constant';
import Manager from './PopperV2/Manager';
import Popup from './PopperV2/Popup';
import Reference from './PopperV2/Reference';
import TooltipV2 from './TooltipV2';
import clsx from './Utils/functions/clsx';

/**
 * @typedef {Object} InfoIconComponentProps
 * @property {string} [hoverContent='Click to know more'] - Hover tooltip text
 * @property {React.ReactNode | string | (() => React.ReactNode)} [popUpContent=''] - Popup content
 * @property {string | number} [popUpContentWidth=''] - Popup content width
 * @property {'top' | 'right' | 'bottom' | 'left'} [placement='right'] - Popup placement
 * @property {boolean} [preventPopperOverflow=true] - Prevent popper overflow
 * @property {Object} [popperProps={}] - Additional popper props
 * @property {string} [color='french-gray'] - Icon color
 * @property {string} [activeColor='bunting'] - Active icon color
 */

/**
 * Info icon with popup component
 * @extends {PureComponent<InfoIconComponentProps>}
 */
export default class InfoIconComponent extends PureComponent {
    static propTypes = {
        hoverContent: PropTypes.string,
        popUpContent: PropTypes.oneOfType([PropTypes.node, PropTypes.string, PropTypes.func]),
        popUpContentWidth: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        placement: PropTypes.oneOf(['top', 'right', 'bottom', 'left']),
        popperProps: PropTypes.shape({}),
        color: PropTypes.string,
        activeColor: PropTypes.string,
    };

    static defaultProps = {
        hoverContent: 'Click to know more',
        popUpContent: '',
        placement: 'right',
        popUpContentWidth: '',
        popperProps: {},
        color: 'french-gray',
        activeColor: 'bunting',
    };

    state = {
        showPopup: false,
        onHover: false,
    };

    render() {
        const {
            hoverContent,
            popUpContent: PopUpContent,
            popUpContentWidth,
            placement,
            popperProps,
            color,
            activeColor,
        } = this.props;
        const { showPopup, onHover } = this.state;
        const { onToggle = EMPTY_FUNCTION } = popperProps || {};
        const infoIconColor =
            onHover || showPopup ? `txn--text-color-${activeColor || color}` : `txn--text-color-${color}`;
        const infoIconClassNames = clsx('comp-info-icon txn--cursor-pointer fa fa-info-circle', infoIconColor);

        return (
            <span
                role="button"
                tabIndex={0}
                onClick={e => e.stopPropagation()}
                onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                    }
                }}>
                <Manager
                    {...popperProps}
                    placement={placement}
                    width={popUpContentWidth}
                    onToggle={v => this.setState({ showPopup: !!v, onHover: !!v }, onToggle(v))}>
                    <Reference>
                        {showPopup ? (
                            <i className={infoIconClassNames} />
                        ) : (
                            <span>
                                <TooltipV2 overlayContent={hoverContent} placement={placement}>
                                    <i
                                        className={infoIconClassNames}
                                        onMouseEnter={() => this.setState({ onHover: true })}
                                        onMouseLeave={() => this.setState({ onHover: false })}
                                    />
                                </TooltipV2>
                            </span>
                        )}
                    </Reference>
                    <Popup>
                        {args => {
                            if (isValidElement(PopUpContent) || isString(PopUpContent)) {
                                return <>{PopUpContent}</>;
                            }
                            return <PopUpContent {...args} />;
                        }}
                    </Popup>
                </Manager>
            </span>
        );
    }
}
