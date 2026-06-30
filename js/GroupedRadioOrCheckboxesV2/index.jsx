import { useEffect } from 'react';
import '../../stylesheets/GroupedRadioOrCheckboxesV2.scss';
import { DEPRECATED_PROPS } from '../InputV2/Input';
import clsx from '../Utils/functions/clsx';
import handleDeprecatedProps from '../Utils/functions/handleDeprecatedProps';
import RadioOrCheckbox, { radioOrCheckboxDefaultProps } from './RadioOrCheckbox';

export const GROUPED_RADIO_OR_CHECKBOXES_DEPRECATED_PROPS = DEPRECATED_PROPS.concat([
    'compact',
    'inputAddonClassName',
    'inputStyle',
    'labelStyle',
    'selectedLabelStyle',
    'slim',
    'spanStyle',
]);

/**
 * @typedef {Object} GroupedRadioOrCheckboxesV2Option
 * @property {string | React.ReactNode} label - Display label for the option
 * @property {any} value - Value of the option
 * @property {boolean} [disabled] - Whether option is disabled
 */

/**
 * @typedef {Object} GroupedRadioOrCheckboxesV2Props
 * @property {GroupedRadioOrCheckboxesV2Option[]} [options=[]] - Array of radio/checkbox options
 * @property {'radio' | 'checkbox'} [type] - Type of input (radio or checkbox)
 * @property {string} [name] - Name attribute for input group
 * @property {any | any[]} [value] - Selected value(s)
 * @property {(value: any) => void} [onChange] - Change event handler
 * @property {string} [className=''] - Additional CSS class name
 * @property {'sm' | 'md' | 'lg'} [size] - Size of the inputs
 * @property {'light' | 'dark'} [background] - Background theme
 * @property {boolean} [highlight] - Highlight the inputs
 * @property {string} [errorMessage] - Error message to display
 * @property {() => void} [onMount] - Callback when component mounts
 */

export const groupedRadioOrCheckboxesDefaultProps = {
    options: [],
    ...radioOrCheckboxDefaultProps,
};

/**
 * GroupedRadioOrCheckboxesV2 - Grouped radio buttons or checkboxes
 * @type {React.FC<GroupedRadioOrCheckboxesV2Props>}
 */
const GroupedRadioOrCheckboxes = allProps => {
    const props = {
        ...groupedRadioOrCheckboxesDefaultProps,
        ...Object.fromEntries(Object.entries(allProps).filter(([, v]) => v !== undefined)),
    };

    const { deprecatedKey } = handleDeprecatedProps({
        deprecatedKeys: GROUPED_RADIO_OR_CHECKBOXES_DEPRECATED_PROPS,
        props,
    });

    if (deprecatedKey) {
        // eslint-disable-next-line no-console
        console.error({
            deprecatedProps: GROUPED_RADIO_OR_CHECKBOXES_DEPRECATED_PROPS,
            message: `'${deprecatedKey}' prop is no longer supported by this component!`,
        });

        return null;
    }

    const { className, options = groupedRadioOrCheckboxesDefaultProps.options, onMount, ...restProps } = props;

    useEffect(() => {
        onMount();
    }, []);

    return (
        <div
            className={clsx(
                'comp--grouped-radio-checkboxes',
                'txn--display-inline-flex-row txn--flex-wrap-wrap',
                className,
            )}>
            {options.map((option, index) => (
                <RadioOrCheckbox
                    {...restProps}
                    index={index}
                    key={typeof option.label === 'string' ? option.label : `_${option.value}`}
                    option={option}
                />
            ))}
        </div>
    );
};

export default GroupedRadioOrCheckboxes;
