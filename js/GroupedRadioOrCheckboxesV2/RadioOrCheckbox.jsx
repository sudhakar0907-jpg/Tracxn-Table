import { useMemo } from 'react';
import InfoIconComponent from '../InfoIcon';
import Input, { inputDefaultProps } from '../InputV2/Input';
import { DEFAULT_CHECK_TYPE, DEFAULT_SIZE, SIZES } from '../Utils/constants';
import clsx from '../Utils/functions/clsx';
import getDerivedPropValue from '../Utils/functions/getDerivedPropValue';

const classNameConfig = {
    sm: 'comp--grouped-radio-checkboxes__radio-checkbox__label--sm txn--text-caption',
    md: 'comp--grouped-radio-checkboxes__radio-checkbox__label--md',
    lg: 'comp--grouped-radio-checkboxes__radio-checkbox__label--lg txn--line-height-md',
    'button-sm': 'txn--padding-vertical-2 txn--padding-horizontal-4',
    'button-md': 'txn--padding-vertical-2 txn--padding-horizontal-8',
    'button-lg': 'txn--padding-vertical-4 txn--padding-horizontal-8',
};

export const radioOrCheckboxDefaultProps = {
    defaultChecked: '',
    id: '',
    isChecked: () => {},
    isControlled: false,
    labelClassName: '',
    name: '',
    showAsButton: false,
    spanClassName: '',
    ...inputDefaultProps,
    inputClassName: '',
    type: DEFAULT_CHECK_TYPE,
    value: '',
};

const RadioOrCheckbox = allProps => {
    const props = {
        ...radioOrCheckboxDefaultProps,
        ...Object.fromEntries(Object.entries(allProps).filter(([, v]) => v !== undefined)),
    };

    const {
        autoFocus,
        defaultChecked,
        id: incomingId,
        inputClassName,
        isChecked,
        isControlled,
        labelClassName,
        showAsButton,
        size: incomingSize,
        spanClassName,
        value: incomingValue,
        ...restProps
    } = props;

    const { index, option, ...inputProps } = restProps;
    const { name, type } = inputProps;

    const id = useMemo(
        () => `${incomingId || 't'}_${name}_${option.value.toString().trim().split(' ').join('')}`,
        [incomingId, name, option.value],
    );
    const size = useMemo(() => getDerivedPropValue(incomingSize, SIZES, DEFAULT_SIZE), [incomingSize]);
    const showInfoIcon = Object.keys(option.infoIconComponentProps || {}).length;
    const showAsButtonClasses = showAsButton ? classNameConfig[`button-${size}`] : null;

    return (
        <span
            className={clsx(
                'comp--grouped-radio-checkboxes__radio-checkbox',
                'txn--display-inline-flex-row txn--flex-align-center',
                showAsButton ? 'txn--margin-right' : 'txn--margin-right-16',
                spanClassName,
            )}>
            <Input
                {...inputProps}
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus={autoFocus && index === 0}
                className={clsx(
                    inputClassName,
                    showAsButton && 'comp--grouped-radio-checkboxes__radio-checkbox__input--show-as-button',
                )}
                defaultChecked={
                    type === 'radio'
                        ? option.value === defaultChecked
                        : (defaultChecked || []).indexOf(option.value) !== -1
                }
                disabled={option.disabled || inputProps.disabled}
                id={id}
                size={size}
                value={option.value}
                {...(isControlled ? { checked: isChecked(option.value) } : {})}
            />
            <label
                className={clsx(
                    'comp--grouped-radio-checkboxes__radio-checkbox__label',
                    showAsButton && 'txn--border txn--border-radius',
                    showAsButtonClasses,
                    classNameConfig[size],
                    'txn--display-inline txn--text-truncate txn--width-auto',
                    showInfoIcon && 'txn--margin-right-4',
                    labelClassName,
                )}
                htmlFor={id}
                title={option.title ? option.title : null}>
                {option.label}
            </label>
            {showInfoIcon ? <InfoIconComponent {...option.infoIconComponentProps} /> : null}
        </span>
    );
};

export default RadioOrCheckbox;
