/**
 * @typedef {Object} ModalBodyProps
 * @property {React.ReactNode} [children] - Body content
 */

/**
 * Modal body component
 * @type {React.FC<ModalBodyProps>}
 */
const ModalBody = props => {
    const { children = null } = props;

    return <>{children}</>;
};

ModalBody.displayName = 'ModalBody';

export default ModalBody;
