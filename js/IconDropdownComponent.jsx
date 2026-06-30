import { isArray } from '@tracxn/utils';
import isEqual from 'lodash/isEqual';
import PropTypes from 'prop-types';
import { Fragment, PureComponent } from 'react';
import '../stylesheets/IconDropdownComponent.scss';
import WrappedButtonV2WithRef, { ButtonV2WithoutStyles } from './ButtonV2';
import Manager from './PopperV2/Manager';
import Popup from './PopperV2/Popup';
import Reference from './PopperV2/Reference';
import withScreenOptions from './PopperWizard/withScreenOptions';
import clsx from './Utils/functions/clsx';
import listToTree from './Utils/functions/listToTree';

/**
 * @typedef {Object} IconDropdownComponentOptionScreen
 * @property {string} id - Screen identifier
 * @property {boolean} [showHeader] - Show screen header
 * @property {boolean} [showPrevNext] - Show previous/next navigation
 * @property {string | Function} [titleRenderer] - Title renderer
 * @property {string | Function} [contentRenderer] - Content renderer
 * @property {boolean | Function} [disablePrev] - Disable previous button
 * @property {boolean | Function} [disableNext] - Disable next button
 */

/**
 * @typedef {Object} IconDropdownComponentOption
 * @property {boolean} [addSeparator] - Add separator after this option
 * @property {React.ReactNode} label - Display label for the option
 * @property {string | number | Object} value - Value of the option
 * @property {string} [cursor='pointer'] - Cursor style
 * @property {boolean} [disabled] - Whether option is disabled
 * @property {string} [icon] - Icon class name
 * @property {string} [parentKey] - Parent key for grouped options
 * @property {string} [id] - Option identifier
 * @property {IconDropdownComponentOptionScreen[]} [screens] - Multi-screen wizard configuration
 */

/**
 * @typedef {Object} IconDropdownComponentProps
 * @property {IconDropdownComponentOption[]} [options=[]] - Array of dropdown options
 * @property {boolean} [isGrouped=false] - Enable grouped dropdown mode
 * @property {boolean} [categorySelectable=false] - Allow category selection in grouped mode
 * @property {Object} [defaultSelected={}] - Default selected item
 * @property {Object} [popperProps={}] - Props for popper component
 * @property {boolean} [isDisabled=false] - Whether the dropdown is disabled
 * @property {number | string} [width='auto'] - Width of the popper
 * @property {boolean} [isHorizontal=false] - Horizontal dropdown layout
 * @property {(item: IconDropdownComponentOption) => void} [onItemSelect] - Selection handler
 * @property {boolean} [hideOnScroll=true] - Hide dropdown on scroll
 * @property {'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end' | 'right' | 'right-start' | 'right-end' | 'auto'} [placement='right-start'] - Popper placement
 * @property {boolean} [slimIcon=false] - Slim icon button without background
 * @property {boolean} [rotateMenuIcon=false] - Rotate menu icon
 * @property {boolean} [invertMenuIconColor=false] - Invert menu icon color
 * @property {boolean} [autoUnselect=false] - Don't preserve selected state
 * @property {string} [className=''] - Additional CSS class name
 * @property {boolean} [disableHover=false] - Disable hover effects
 * @property {React.ReactNode} [dropdownAnchor] - Custom dropdown anchor element
 * @property {() => void} [onMenuClick] - Callback for menu icon click
 * @property {boolean} [compact=true] - Compact spacing for options
 * @property {(previousScreenId: string, currentScreenId: string, optionId: string) => void} [onScreenChange] - Screen change callback
 * @property {number} [iconFontSize=14] - Icon font size in pixels
 * @property {number} [iconWidth=20] - Icon width in pixels
 * @property {boolean} [useButtonV2=false] - Use ButtonV2 component
 */

/**
 * Icon Dropdown
 * @type {React.ComponentClass<IconDropdownComponentProps>}
 */
export default class IconDropdownComponent extends PureComponent {
    static propTypes = {
        options: PropTypes.arrayOf(
            PropTypes.shape({
                addSeparator: PropTypes.bool,
                label: PropTypes.node,
                value: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.object]),
                cursor: PropTypes.string,
                disabled: PropTypes.bool,
                icon: PropTypes.string, // Optional
                parentKey: PropTypes.string,
                id: PropTypes.string,
                screens: PropTypes.arrayOf(
                    PropTypes.shape({
                        id: PropTypes.string,
                        showHeader: PropTypes.bool,
                        showPrevNext: PropTypes.bool,
                        titleRenderer: PropTypes.oneOfType([PropTypes.string, PropTypes.func]),
                        contentRenderer: PropTypes.oneOfType([PropTypes.string, PropTypes.func]),
                        disablePrev: PropTypes.oneOfType([PropTypes.bool, PropTypes.func]),
                        disableNext: PropTypes.oneOfType([PropTypes.bool, PropTypes.func]),
                    }),
                ),
            }),
        ),
        isGrouped: PropTypes.bool,
        categorySelectable: PropTypes.bool,
        defaultSelected: PropTypes.shape({}),
        popperProps: PropTypes.shape({}),
        isDisabled: PropTypes.bool,
        width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
        isHorizontal: PropTypes.bool,
        onItemSelect: PropTypes.func,
        hideOnScroll: PropTypes.bool,
        placement: PropTypes.oneOf([
            'top',
            'top-start',
            'top-end',
            'bottom',
            'bottom-start',
            'bottom-end',
            'left',
            'left-start',
            'left-end',
            'right',
            'right-start',
            'right-end',
            'auto',
        ]),
        slimIcon: PropTypes.bool,
        rotateMenuIcon: PropTypes.bool,
        invertMenuIconColor: PropTypes.bool,
        autoUnselect: PropTypes.bool,
        className: PropTypes.string,
        disableHover: PropTypes.bool,
        dropdownAnchor: PropTypes.node,
        onMenuClick: PropTypes.func,
        compact: PropTypes.bool,
        /** 3 arguments: (previousScreenId, currentScreenId, optionId)  */
        onScreenChange: PropTypes.func,
        iconFontSize: PropTypes.number,
        iconWidth: PropTypes.number,
        useButtonV2: PropTypes.bool,
    };

    static defaultProps = {
        options: [],
        defaultSelected: {},
        isDisabled: false,
        isGrouped: false,
        categorySelectable: false,
        placement: 'right-start',
        isHorizontal: false,
        hideOnScroll: true,
        width: 'auto',
        slimIcon: false,
        rotateMenuIcon: false,
        invertMenuIconColor: false,
        autoUnselect: false,
        popperProps: {},
        className: '',
        onItemSelect: () => {},
        disableHover: false,
        dropdownAnchor: (
            <span className="icon-dropdown-btn">
                <span className="dot" />
            </span>
        ),
        onMenuClick: () => {},
        compact: true,
        onScreenChange: () => {},
        iconFontSize: 14,
        iconWidth: 20,
        useButtonV2: false,
    };

    constructor(props) {
        super(props);

        const { defaultSelected } = props;

        this.state = {
            _selected: typeof defaultSelected === 'object' ? defaultSelected : {},
            renderScreensForOption: null,
        };
    }

    handleItemClick = item => {
        const { isSelectable = true, parentKey } = item;
        const { onItemSelect, autoUnselect, isGrouped, categorySelectable } = this.props;
        const { _selected: selected } = this.state;

        if (!isSelectable) return;

        if (!isGrouped || (isGrouped && categorySelectable) || (isGrouped && parentKey !== null)) {
            onItemSelect(item);

            let updatedSelected = selected;

            if (item.screens) this.setState({ renderScreensForOption: item.id });
            else {
                if (isArray(selected)) {
                    if (item.active !== false) {
                        updatedSelected = updatedSelected.filter(itm => itm.parentKey !== parentKey);
                        updatedSelected.push(item);
                    }
                } else updatedSelected = item;

                this.setState({ _selected: !autoUnselect ? updatedSelected : {} });
                this.hidePopper();
            }
        }
    };

    handleToggle(opened) {
        const { popperProps: { onToggle = () => {} } = {}, onMenuClick = () => {} } = this.props;

        if (!opened) {
            this.setState({
                renderScreensForOption: null,
                screenId: null,
            });
        }

        onToggle(opened);
        onMenuClick(opened);
    }

    isActiveItem = item => {
        const { _selected: selected } = this.state;

        return !item.disabled && isArray(selected)
            ? selected.find(({ value } = {}) => isEqual(value, item.value))
            : isEqual(selected.value, item.value);
    };

    createOptions = ({ item, disableHover, isGrouped, categorySelectable }) => {
        if (!item) {
            return null;
        }
        const { compact, iconFontSize, iconWidth } = this.props;
        const { disabled, cursor = 'pointer', icon, label, children, addSeparator, isSelectable = true } = item;
        let childrenRenders = [];
        if (children && children.length) {
            childrenRenders = children.map(child => this.createOptions({ item: child, disableHover, isGrouped }));
        }

        let itemClassName = 'icon-dropdown-popper__item';
        itemClassName += this.isActiveItem(item) ? ' txn--text-body-bold icon-dropdown-popper__item--active' : '';
        itemClassName += disabled ? ' icon-dropdown-popper__item--disabled' : '';
        if (isGrouped)
            itemClassName += ` txn--display-flex-row icon-dropdown-popper__item--${
                isGrouped && item.parentKey === null ? 'grouped' : 'single'
            }`;

        // it is a header of a category
        if (isGrouped && item.parentKey === null) {
            if (!categorySelectable || !isSelectable) {
                itemClassName += ` dropdown__item--category--unselectable`;
            } else itemClassName += ` dropdown__item--category--selectable txn--text-color-mine-shaft`;
        }
        if (!compact) {
            itemClassName += ` icon-dropdown-popper__item--non-compact`;
        }
        const spanClassName = disableHover ? ' icon-dropdown-popper__item--disable-hover' : '';
        return (
            <Fragment key={item.value}>
                <li
                    className={`${itemClassName} ${addSeparator ? 'txn--border-top-alt' : ''} `}
                    key={item.value}
                    style={{ cursor: disabled ? 'default' : cursor }}>
                    <span
                        tabIndex={0}
                        role="button"
                        id={item.value}
                        className={`${spanClassName} txn--display-flex-row txn--flex-align-center txn--full-width`}
                        onKeyPress={e => {
                            if (e.which === 13) {
                                this.handleItemClick(item);
                            }
                        }}
                        onClick={() => {
                            this.handleItemClick(item);
                        }}>
                        {icon ? (
                            <i
                                className={`fa ${icon} txn--padding-right-8 txn--text-center`}
                                style={{ fontSize: iconFontSize, width: iconWidth }}
                            />
                        ) : null}
                        {label}
                    </span>
                </li>
                {childrenRenders.length ? childrenRenders : null}
            </Fragment>
        );
    };

    goToScreen = screenId => {
        if (screenId) {
            const { onScreenChange, options = [] } = this.props;
            let { screenId: previousScreenId } = this.state;
            const { renderScreensForOption } = this.state;
            this.setState(
                {
                    screenId,
                },
                () => {
                    if (!previousScreenId) {
                        const option = options.find(op => op.id === renderScreensForOption);
                        ({ screens: [{ id: previousScreenId } = {}] = [] } = option || {});
                    }
                    onScreenChange(previousScreenId, screenId, renderScreensForOption);
                },
            );
        }
    };

    goToList = () => {
        const { screenId: previousScreenId, renderScreensForOption } = this.state;
        const { onScreenChange } = this.props;
        this.setState(
            {
                renderScreensForOption: null,
                screenId: null,
            },
            () => {
                onScreenChange(previousScreenId, null, renderScreensForOption);
            },
        );
    };

    renderScreens = () => {
        const { renderScreensForOption, screenId } = this.state;
        const { options } = this.props;
        const selectedOption = options.find(op => op.id === renderScreensForOption);
        const { screens = [] } = selectedOption;
        const index = screenId ? screens.findIndex(s => s.id === screenId) : 0;
        return withScreenOptions({
            screens,
            index,
            goToScreen: this.goToScreen,
            hidePopper: this.hidePopper,
            goToList: this.goToList,
        });
    };

    renderDropdownItems() {
        const { disableHover, options: opts, isGrouped, categorySelectable } = this.props;

        const options = isGrouped ? listToTree(opts) : opts;

        return options.map(item => this.createOptions({ item, disableHover, isGrouped, categorySelectable }));
    }

    render() {
        const {
            options = [],
            defaultSelected,
            slimIcon,
            rotateMenuIcon,
            placement,
            invertMenuIconColor,
            isDisabled,
            isHorizontal,
            width,
            onItemSelect,
            hideOnScroll,
            autoUnselect,
            className,
            dropdownAnchor,
            popperProps: { popupClassName, ...popperProps } = {},
            disableHover,
            isGrouped,
            compact,
            categorySelectable,
            onMenuClick,
            iconFontSize,
            iconWidth,
            useButtonV2,
            ...props
        } = this.props;

        if (!options.length) return null;

        const { renderScreensForOption } = this.state;
        const Button = useButtonV2 ? WrappedButtonV2WithRef : ButtonV2WithoutStyles;

        return (
            <Manager
                width={width}
                placement={placement}
                disabled={isDisabled}
                slim
                onToggle={opened => this.handleToggle(opened)}
                offset={3}
                {...popperProps}>
                <Reference>
                    <Button
                        {...props}
                        className={clsx(
                            className,
                            'icon-dropdown',
                            rotateMenuIcon && 'icon-dropdown--rotate-icon',
                            slimIcon && 'icon-dropdown--icon-slim',
                            invertMenuIconColor && 'icon-dropdown--inverted-icon-color',
                            !useButtonV2 && 'txn--padding-clear',
                        )}>
                        {dropdownAnchor}
                    </Button>
                </Reference>
                <Popup className={popupClassName}>
                    {({ close }) => {
                        if (!this.hidePopper) this.hidePopper = close;

                        return renderScreensForOption ? (
                            this.renderScreens()
                        ) : (
                            <div
                                className={clsx(
                                    'icon-dropdown icon-dropdown-popper',
                                    'txn--full-width',
                                    isHorizontal && 'icon-dropdown--horizontal',
                                )}>
                                <ul className="icon-dropdown-popper__list txn--text-truncate">
                                    {this.renderDropdownItems()}
                                </ul>
                            </div>
                        );
                    }}
                </Popup>
            </Manager>
        );
    }
}
