import { useButton } from '@react-aria/button';
import { useLink as useRALink } from '@react-aria/link';
import { mergeProps, useObjectRef } from '@react-aria/utils';
import { EMPTY_FUNCTION } from '../constant';
import '../stylesheets/ButtonV2.scss';
import clsx from './Utils/functions/clsx';
import getDerivedPropValue from './Utils/functions/getDerivedPropValue';

export const sizes = ['sm', 'md', 'lg'];
export const colors = ['primary', 'danger', 'upgrade', 'success', 'subtle'];
export const variants = ['primary', 'secondary', 'tertiary', 'minimal'];
const iconPositions = ['lead', 'trail'];

/**
 * @typedef {Object} ButtonV2Props
 * @property {React.ReactNode} [children] - Button text content
 * @property {Function} [onClick] - Click event handler
 * @property {boolean} [disabled] - Disable the button
 * @property {'sm' | 'md' | 'lg'} [size='sm'] - Button size
 * @property {'primary' | 'secondary' | 'tertiary' | 'minimal'} [variant='primary'] - Button style variant
 * @property {'primary' | 'danger' | 'upgrade' | 'success' | 'subtle'} [color='primary'] - Button color
 * @property {string} [icon] - FontAwesome icon class (e.g., 'fa-check')
 * @property {'lead' | 'trail'} [iconPosition='lead'] - Icon position relative to text
 * @property {string} [className] - Additional CSS classes
 * @property {'button' | 'submit' | 'reset'} [type='button'] - HTML button type (button, submit, reset)
 * @property {boolean | React.ElementType} [useLink] - Render as link element (true/'a') or provide custom element/component
 * @property {string} [href] - Link href (when useLink is true)
 * @property {string} [to] - Router link destination (when useLink is a router Link component)
 * @property {string} [target] - Link target attribute (e.g., '_blank')
 * @property {string} [rel] - Link rel attribute (e.g., 'noopener noreferrer')
 */

const sizeClassNameConfig = {
    sm: 'comp--button--sm txn--line-height-xs txn--padding-vertical-8 txn--padding-horizontal-12',
    md: 'comp--button--md txn--padding-vertical-8 txn--padding-horizontal-12',
    lg: 'comp--button--lg txn--line-height-md txn--padding-vertical-12 txn--padding-horizontal-16',
};

// eslint-disable-next-line react/prop-types
/**
 * Link element wrapper for accessibility
 * @param {Object} props
 * @param {Object} props.elementProps - Accessibility props
 * @param {React.Ref} props.ref - Element ref
 * @param {boolean | Function} props.useLink - Link element or custom element
 * @returns {React.ReactElement}
 */
const LinkElement = ({ ref, elementProps, useLink, ...props }) => {
    const innerRef = useObjectRef(ref);
    const { linkProps, isPressed } = useRALink(elementProps, innerRef);

    const Element = typeof useLink !== 'boolean' ? useLink : 'a';

    // eslint-disable-next-line react/button-has-type
    return <Element ref={innerRef} {...mergeProps(linkProps, props)} data-pressed={isPressed ? true : undefined} />;
};

// eslint-disable-next-line react/prop-types
/**
 * Button element wrapper for accessibility
 * @param {Object} props
 * @param {Object} props.elementProps - Accessibility props
 * @param {React.Ref} props.ref - Element ref
 * @returns {React.ReactElement}
 */
const ButtonElement = ({ ref, elementProps, ...props }) => {
    const innerRef = useObjectRef(ref);
    const { buttonProps, isPressed } = useButton(elementProps, innerRef);

    // eslint-disable-next-line react/button-has-type
    return <button ref={innerRef} {...mergeProps(buttonProps, props)} data-pressed={isPressed ? true : undefined} />;
};

// eslint-disable-next-line react/prop-types
/**
 * Unstyled button component with minimal styling
 * @type {React.FC<ButtonV2Props & {ref?: React.Ref<HTMLButtonElement>}>}
 */
export const ButtonV2WithoutStyles = ({ ref, onClick, disabled, type, children, className, ...props }) => {
    return (
        <ButtonElement
            ref={ref}
            elementProps={{ onPress: onClick, isDisabled: disabled, type }}
            {...props}
            className={clsx('comp--button-unstyled', className)}>
            {children}
        </ButtonElement>
    );
};

/**
 * Main ButtonV2 component - versatile button with multiple sizes, colors, and variants
 * @type {React.FC<ButtonV2Props & {ref?: React.Ref<HTMLButtonElement>}>}
 */
const ButtonV2 = ({ ref, ...props }) => {
    const {
        useLink = false,
        icon = '',
        iconPosition: incomingIconPosition = 'lead',
        children = null,
        size: incomingSize = 'sm',
        color: incomingColor = 'primary',
        variant: incomingVariant = 'primary',
        onClick = EMPTY_FUNCTION,
        disabled = undefined,
        className = '',
        type = 'button',
        ...restProps
    } = props;

    // Removing style prop support
    const { style, ...remainingProps } = restProps;

    const size = getDerivedPropValue(incomingSize, sizes, 'sm');
    const iconPosition = getDerivedPropValue(incomingIconPosition, iconPositions, 'lead');
    const color = getDerivedPropValue(incomingColor, colors, 'primary');
    const variant = getDerivedPropValue(incomingVariant, variants, 'primary');

    const elementProps = { ...restProps, isDisabled: disabled, onPress: onClick, type };

    if (variant === 'minimal' && color === 'subtle') {
        // eslint-disable-next-line no-console
        console.warn(
            "Don't use variant='minimal' and color='subtle' at the same time. If you want to use Subtle Button just remove the variant prop.",
        );
    }

    const iconElement = icon ? <i className={`fa ${icon}`} /> : null;

    const elementClassName = clsx(
        'comp--button txn--display-inline-block txn--text-center txn--text-color-white txn--font-medium txn--background-color-transparent txn--border txn--border-color-transparent txn--border-radius-smd txn--white-space-nowrap txn--cursor-pointer',
        sizeClassNameConfig[size],
        icon ? '' : 'comp--button--min-width',
        variant === 'minimal' || disabled ? '' : `comp--button--color-${color}`,
        variant !== 'minimal' && color === 'subtle' ? '' : `comp--button--variant-${variant}`,
        className,
    );

    const Element = useLink ? LinkElement : ButtonElement;

    return (
        <Element
            ref={ref}
            className={elementClassName}
            elementProps={elementProps}
            // Pass undefined if false to avoid passing false to DOM
            useLink={useLink || undefined}
            {...remainingProps}>
            {iconPosition === 'lead' ? iconElement : null}
            {icon && children ? (
                <span className={iconPosition === 'lead' ? 'txn--margin-left-4' : 'txn--margin-right-4'}>
                    {children}
                </span>
            ) : (
                children
            )}
            {iconPosition === 'trail' ? iconElement : null}
        </Element>
    );
};

export default ButtonV2;
