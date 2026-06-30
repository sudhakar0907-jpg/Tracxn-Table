import { useEffect, useMemo } from 'react';
import '../../stylesheets/InputV2.scss';
import {
    BACKGROUNDS,
    borderCorners,
    borderTypesConfig,
    CHECK_TYPES,
    DEFAULT_BACKGROUND,
    DEFAULT_CHECK_TYPE,
    DEFAULT_SIZE,
    defaultBorderType,
    SIZES,
} from '../Utils/constants';
import CopyPasteMixin from '../Utils/CopyPasteUtil';
import clsx from '../Utils/functions/clsx';
import getBorderRadius from '../Utils/functions/getBorderRadius';
import getDerivedPropValue from '../Utils/functions/getDerivedPropValue';
import handleDeprecatedProps from '../Utils/functions/handleDeprecatedProps';
import getFieldStatus from './Utils/getFieldStatus';

const classNameConfig = {
    sm: 'comp--input--sm txn--text-caption txn--line-height-xs txn--padding-vertical-8 txn--padding-horizontal-12',
    md: 'comp--input--md txn--padding-vertical-8 txn--padding-horizontal-12',
    lg: 'comp--input--lg txn--line-height-md txn--padding-vertical-12 txn--padding-horizontal-16',
    highlight:
        'comp--input--highlight comp--form-field--highlight txn--background-color-seashell txn--border-color-pumpkin-orange',
    error: 'comp--input--error comp--form-field--error txn--background-color-very-light-pink txn--border-color-firebrick',
    'ghost-white': 'comp--form-field--ghost-white txn--background-color-ghost-white',
    white: 'comp--form-field--white txn--background-color-white',
};

export const DEPRECATED_PROPS = ['label', 'style'];

/**
 * @typedef {Object} InputV2BorderRadius
 * @property {Object} [corners] - Corner radius configuration
 * @property {'solid' | 'dashed' | 'dotted'} [type='solid'] - Border type
 */

/**
 * @typedef {Object} InputV2Props
 * @property {string} [accept=''] - Accept attribute for file inputs
 * @property {boolean} [autoFocus=false] - Auto-focus on mount
 * @property {'light' | 'dark' | 'ghost-white' | 'white'} [background='light'] - Background theme
 * @property {InputV2BorderRadius} [borderRadius] - Border radius configuration
 * @property {string} [className=''] - Additional CSS class name
 * @property {boolean} [disabled=false] - Whether the input is disabled
 * @property {string} [errorMessage=''] - Error message to display
 * @property {boolean} [highlight=false] - Highlight the input
 * @property {boolean} [isPartiallyChecked=false] - Partially checked state for checkbox
 * @property {number} [maxPasteWords=5] - Maximum words that can be pasted
 * @property {string} [name=''] - Input name attribute
 * @property {(e: React.FocusEvent<HTMLInputElement>) => void} [onBlur] - Blur event handler
 * @property {(e: React.ChangeEvent<HTMLInputElement>) => void} [onChange] - Change event handler
 * @property {(e: React.KeyboardEvent<HTMLInputElement>) => void} [onKeyPress] - Key press event handler
 * @property {() => void} [onMaxPasteWords] - Callback when max paste words exceeded
 * @property {() => void} [onMount] - Callback when component mounts
 * @property {string} [placeholder=''] - Placeholder text
 * @property {boolean} [restrictCopyPaste=false] - Disable copy/paste functionality
 * @property {'sm' | 'md' | 'lg'} [size='md'] - Size of the input
 * @property {'text' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'checkbox' | 'radio' | 'file'} [type='text'] - Input type
 * @property {string | number} [value] - Controlled input value
 * @property {string} [id] - ID attribute for the input
 */

export const inputDefaultProps = {
    accept: '',
    autoFocus: false,
    background: DEFAULT_BACKGROUND,
    borderRadius: {
        type: defaultBorderType,
        corners: borderCorners,
    },
    className: '',
    disabled: false,
    highlight: false,
    isPartiallyChecked: false,
    maxPasteWords: 5,
    name: '',
    onBlur: () => {},
    onChange: () => {},
    onKeyPress: () => {},
    onMaxPasteWords: () => {},
    onMount: () => {},
    placeholder: '',
    restrictCopyPaste: false,
    size: DEFAULT_SIZE,
    type: 'text',
    value: null,
};

/**
 * InputV2 component with theme support and enhanced styling
 * @type {React.ForwardRefExoticComponent<InputV2Props & React.RefAttributes<HTMLInputElement>>}
 */
const Input = ({ ref, ...allProps }) => {
    const props = {
        ...inputDefaultProps,
        ...Object.fromEntries(Object.entries(allProps).filter(([, v]) => v !== undefined)),
    };

    const { deprecatedKey } = handleDeprecatedProps({ deprecatedKeys: DEPRECATED_PROPS, props });

    if (deprecatedKey) {
        // eslint-disable-next-line no-console
        console.error({
            deprecatedProps: DEPRECATED_PROPS,
            message: `'${deprecatedKey}' prop is no longer supported by this component!`,
        });

        return null;
    }

    const {
        autoFocus,
        background: incomingBackground,
        borderRadius: { corners = borderCorners, type: borderType = defaultBorderType } = {},
        className,
        highlight,
        isPartiallyChecked,
        maxPasteWords,
        onMaxPasteWords,
        onMount,
        restrictCopyPaste,
        size: incomingSize,
        ...restProps
    } = props;
    const { errorMessage, ...restInputProps } = restProps;
    const { id, type, value } = restInputProps;

    useEffect(() => {
        onMount();

        if (id && restrictCopyPaste) {
            CopyPasteMixin.addCopyPasteListenerToElement({
                id,
                maxPasteWords,
                onMaxPasteWords,
            });
        }

        return () => {
            if (id && restrictCopyPaste) {
                CopyPasteMixin.removeCopyPasteListenerFromElement({
                    id,
                });
            }
        };
    }, []);

    const size = useMemo(() => getDerivedPropValue(incomingSize, SIZES, DEFAULT_SIZE), [incomingSize]);
    const background = useMemo(
        () => getDerivedPropValue(incomingBackground, BACKGROUNDS, DEFAULT_BACKGROUND),
        [incomingBackground],
    );
    const borderRadius = useMemo(
        () =>
            getBorderRadius({
                borderTypesConfig,
                defaultBorderType,
                corners,
                defaultClassName: 'txn--border-radius-smd',
                type: borderType,
            }),
        [corners, borderType],
    );
    const isCheckType = useMemo(() => CHECK_TYPES.includes(type), [type]);
    const fieldStatus = useMemo(
        () => getFieldStatus({ highlight, isCheckType, errorMessage, value }),
        [highlight, isCheckType, errorMessage, !value],
    );

    return (
        <input
            autoComplete="off"
            {...restInputProps}
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus={autoFocus}
            className={clsx(
                'comp--input comp--form-field',
                'txn--display-inline-block txn--text-color-bunting txn--border',
                classNameConfig[size],
                className,
                'txn--full-width',
                ...(isCheckType
                    ? [
                          'txn--position-relative txn--cursor-pointer',
                          type === DEFAULT_CHECK_TYPE ? 'txn--border-radius-round' : 'txn--border-radius',
                      ]
                    : ['txn--border-color-mercury', classNameConfig[background], borderRadius]),
                fieldStatus && classNameConfig[fieldStatus],
                type === 'checkbox' && isPartiallyChecked && 'comp--input--partially-checked',
            )}
            ref={ref}
        />
    );
};

export default Input;
