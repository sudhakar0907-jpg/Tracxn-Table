/**
 * @typedef {Object} ModalFooterProps
 * @property {React.ReactNode} [children] - Footer content
 */

/**
 * Modal footer component
 * @type {React.FC<ModalFooterProps>}
 */
const ModalFooter = props => {
    const { children = null } = props;

    return <>{children}</>;
};

ModalFooter.displayName = 'ModalFooter';

export default ModalFooter;
