import { useMemo } from 'react';
import '../stylesheets/LabelV2.scss';
import { DEFAULT_SIZE, SIZES } from './Utils/constants';
import clsx from './Utils/functions/clsx';
import getDerivedPropValue from './Utils/functions/getDerivedPropValue';
import handleDeprecatedProps from './Utils/functions/handleDeprecatedProps';

const classNameConfig = {
    sm: 'comp--label--sm txn--text-caption',
    md: 'comp--label--md',
    lg: 'comp--label--lg',
    'addon-sm': 'comp--label__addon--sm txn--text-caption',
    'addon-md': 'comp--label__addon--md',
    'addon-lg': 'comp--label__addon--lg',
    'info-sm': 'comp--label__info--sm txn--text-caption',
    'info-md': 'comp--label__info--md',
    'info-lg': 'comp--label__info--lg',
};

export const DEPRECATED_PROPS = ['disabled', 'iconClass', 'iconClick', 'name', 'showInfoIcon', 'style'];

/**
 * @typedef {Object} LabelV2Props
 * @property {string} [addon] - Addon text to display
 * @property {string} [addonClassName=''] - Additional CSS class for addon
 * @property {string} [className=''] - Additional CSS class name
 * @property {boolean} [horizontal=true] - Label alignment (horizontal or vertical)
 * @property {string} [htmlFor=''] - htmlFor attribute for input
 * @property {string} [infoIcon=''] - Info icon class or identifier
 * @property {string} [infoMessage=''] - Info message to show on hover
 * @property {boolean} [isRequired=false] - Whether field is required (shows asterisk)
 * @property {string} [label] - Label text content
 * @property {(e: React.MouseEvent) => void} [onInfoIconClick] - Callback for info icon click
 * @property {'sm' | 'md' | 'lg'} [size='md'] - Size of the label
 * @property {string} [spanClassName=''] - Additional CSS class for span element
 * @property {boolean} [truncateLabel=false] - Whether to truncate long labels
 */

export const labelDefaultProps = {
    addon: undefined,
    addonClassName: '',
    className: '',
    horizontal: true,
    htmlFor: '',
    infoIcon: '',
    infoMessage: '',
    isRequired: false,
    label: undefined,
    onInfoIconClick: () => {},
    size: DEFAULT_SIZE,
    spanClassName: '',
    truncateLabel: false,
};

/**
 * LabelV2 component - Enhanced label with theme support
 * @type {React.FC<LabelV2Props>}
 */
const Label = allProps => {
    const props = {
        ...labelDefaultProps,
        ...Object.fromEntries(Object.entries(allProps).filter(([, v]) => v !== undefined)),
    };

    const {
        addon,
        addonClassName,
        horizontal,
        infoIcon,
        infoMessage,
        isRequired,
        onInfoIconClick,
        size: incomingSize,
        spanClassName = '',
        ...labelProps
    } = props;

    const { deprecatedKey } = handleDeprecatedProps({ deprecatedKeys: DEPRECATED_PROPS, props });

    if (deprecatedKey) {
        // eslint-disable-next-line no-console
        console.error({
            deprecatedProps: DEPRECATED_PROPS,
            message: `'${deprecatedKey}' prop is no longer supported by this component!`,
        });

        return null;
    }

    const { className: labelClassName, htmlFor, label, truncateLabel, ...restLabelProps } = labelProps;

    const size = useMemo(() => getDerivedPropValue(incomingSize, SIZES, DEFAULT_SIZE), [incomingSize]);

    const className = clsx(
        'txn--text-capitalize txn--text-break-all',
        'txn--margin-bottom-4 txn--padding-right-16',
        labelClassName,
    );
    const labelClasses = clsx(
        'comp--label',
        classNameConfig[size],
        'txn--font-regular',
        truncateLabel && 'txn--text-truncate',
    );
    const spanClasses = clsx(
        spanClassName,
        isRequired && 'comp--label--required',
        !(horizontal && size !== 'sm') && 'txn--font-bold',
    );
    const infoContainerClasses = classNameConfig[`info-${size}`];
    const addonContainerClasses = classNameConfig[`addon-${size}`];

    return addon || infoIcon ? (
        <div className={clsx('comp--label--container', 'txn--display-flex-row txn--flex-1', className)}>
            <label {...restLabelProps} className={clsx('txn--margin-bottom-clear', labelClasses)} htmlFor={htmlFor}>
                <span className={spanClasses}>{label}</span>
            </label>
            {infoIcon ? (
                <span
                    className={clsx(
                        'comp--label__info',
                        infoContainerClasses,
                        'txn--display-inline-flex-row txn--flex-align-center',
                        'txn--position-relative',
                        'txn--margin-left-4',
                    )}>
                    <i
                        aria-label="info"
                        className={clsx('txn--vertical-align-middle', 'fa', infoIcon)}
                        onClick={onInfoIconClick}
                        onKeyPress={e => {
                            if (e.which === 13) onInfoIconClick(e);
                        }}
                        role="button"
                        tabIndex={0}
                    />
                    {infoMessage ? (
                        <div className={clsx('comp--label__info__message', 'txn--text-break-word txn--text-left')}>
                            {infoMessage}
                        </div>
                    ) : null}
                </span>
            ) : null}
            {addon ? (
                <span
                    className={clsx('comp--label__addon', addonContainerClasses, 'txn--margin-left-4', addonClassName)}>
                    {addon}
                </span>
            ) : null}
        </div>
    ) : (
        <label {...restLabelProps} className={clsx(labelClasses, className)} htmlFor={htmlFor}>
            <span className={spanClasses}>{label}</span>
        </label>
    );
};

export default Label;
