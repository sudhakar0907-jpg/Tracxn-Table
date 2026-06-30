/**
 * @typedef {Object} ModalHeaderProps
 * @property {React.ReactNode} [children] - Header content
 */

/**
 * Modal header component
 * @type {React.FC<ModalHeaderProps>}
 */
const ModalHeader = props => {
    const { children = null } = props;

    return <>{children}</>;
};

ModalHeader.displayName = 'ModalHeader';

export default ModalHeader;
