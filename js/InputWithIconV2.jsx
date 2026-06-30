import { useCallback, useMemo, useRef } from 'react';
import '../stylesheets/InputWithIconV2.scss';
import { isFunction } from '@tracxn/utils';
import Input, { inputDefaultProps } from './InputV2/Input';
import { DEFAULT_SIZE, SIZES } from './Utils/constants';
import clsx from './Utils/functions/clsx';
import getDerivedPropValue from './Utils/functions/getDerivedPropValue';

/**
 * @typedef {Object} InputWithIconV2Props
 * @property {string} [className=''] - Additional CSS class name
 * @property {string} [inputClassName=''] - Input CSS class name
 * @property {string} [iconClassName='fa fa-search'] - Icon CSS class
 * @property {boolean} [showClearButton=false] - Show clear button
 * @property {(inputRef: React.RefObject<HTMLInputElement>) => void} [onClearInput] - Clear input callback
 * @property {boolean} [showSearchIcon=true] - Show search icon
 * @property {'sm' | 'md' | 'lg'} [size='md'] - Input size
 * @property {boolean} [disabled] - Disabled state
 * @property {React.Ref<HTMLInputElement>} [ref] - Optional ref to the underlying input (merged with internal ref)
 */

const classNameConfig = {
    'search-sm': 'comp--input-with-icon__search-icon--sm txn--font-12',
    'search-md': 'comp--input-with-icon__search-icon--md',
    'search-lg': 'comp--input-with-icon__search-icon--lg',
    'show-search-sm': 'txn--padding-left-28',
    'show-search-md': 'txn--padding-left-28',
    'show-search-lg': 'txn--padding-left-40',
    'show-clear-sm': 'txn--padding-right-28',
    'show-clear-md': 'txn--padding-right-28',
    'show-clear-lg': 'txn--padding-right-40',
    'clear-sm': 'comp--input-with-icon__clear-icon--sm txn--font-12',
    'clear-md': 'comp--input-with-icon__clear-icon--md',
    'clear-lg': 'comp--input-with-icon__clear-icon--lg',
};

export const inputWithIconDefaultProps = {
    className: '',
    iconClassName: 'fa fa-search',
    onClearInput: () => {},
    showClearButton: false,
    showSearchIcon: true,
    ...inputDefaultProps,
    inputClassName: '',
};

/**
 * Input with icon V2 component
 * @type {React.FC<InputWithIconV2Props>}
 */
const InputWithIcon = allProps => {
    const props = {
        ...inputWithIconDefaultProps,
        ...Object.fromEntries(Object.entries(allProps).filter(([, v]) => v !== undefined)),
    };

    const {
        className = '',
        disabled,
        iconClassName = 'fa fa-search',
        inputClassName = '',
        showClearButton = false,
        onClearInput = inputWithIconDefaultProps.onClearInput,
        showSearchIcon = true,
        size: incomingSize,
        ref: refProp,
        ...restProps
    } = props;

    const inputRef = useRef();

    const setInputRef = useCallback(
        el => {
            inputRef.current = el;
            if (refProp) {
                if (isFunction(refProp)) {
                    refProp(el);
                } else {
                    refProp.current = el;
                }
            }
        },
        [refProp],
    );

    const handleClear = () => {
        onClearInput(inputRef);
        inputRef?.current?.focus();
    };

    const size = useMemo(() => getDerivedPropValue(incomingSize, SIZES, DEFAULT_SIZE), [incomingSize]);
    const [inputClassesWithSearchIcon, searchIconClasses] = useMemo(
        () => (showSearchIcon ? [classNameConfig[`show-search-${size}`], classNameConfig[`search-${size}`]] : []),
        [showSearchIcon, size],
    );
    const [inputClassesWithClearButton, clearButtonClasses] = useMemo(
        () => (showClearButton ? [classNameConfig[`show-clear-${size}`], classNameConfig[`clear-${size}`]] : []),
        [showClearButton, size],
    );

    return (
        <div className={clsx('comp--input-with-icon txn--position-relative', className)}>
            {showSearchIcon ? (
                <i
                    className={clsx(
                        iconClassName,
                        'txn--position-absolute',
                        'comp--input-with-icon__search-icon',
                        searchIconClasses,
                        'txn--text-color-aluminum',
                    )}
                />
            ) : null}
            <Input
                className={clsx(inputClassesWithSearchIcon, inputClassesWithClearButton, inputClassName)}
                disabled={disabled}
                size={size}
                {...restProps}
                ref={setInputRef}
            />
            {showClearButton ? (
                <button
                    aria-label="Clear input"
                    className={clsx(
                        'comp--input-with-icon__clear-icon',
                        clearButtonClasses,
                        'txn--position-absolute txn--display-inline-block',
                        'txn--border-clear txn--padding-clear txn--background-color-transparent',
                    )}
                    disabled={disabled}
                    onClick={handleClear}
                    onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            handleClear();
                        }
                    }}
                    type="button">
                    <i id="clearBtn" className="txn--icon-cancel txn--text-color-monsoon" />
                </button>
            ) : null}
        </div>
    );
};

export default InputWithIcon;
