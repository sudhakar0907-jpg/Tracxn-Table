/**
 * @typedef {Object} ModalTitleProps
 * @property {React.ReactNode} [children] - Title content
 * @property {string} [className=''] - Additional CSS class
 */

/**
 * Modal title component
 * @type {React.FC<ModalTitleProps>}
 */
const ModalTitle = props => {
    const { children = null, className = '' } = props;

    return <h4 className={`txn--margin-clear ${className}`}>{children}</h4>;
};

ModalTitle.displayName = 'ModalTitle';

export default ModalTitle;
