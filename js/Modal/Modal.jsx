import { isExisty, isObject, isServer } from '@tracxn/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { DEFAULT_BOOL_FUNCTION, EMPTY_FUNCTION, EMPTY_OBJECT } from '../../constant';
import '../../stylesheets/Modal.scss';
import ClientProperties from '../Utils/ClientProperties';
import clsx from '../Utils/functions/clsx';

/**
 * @typedef {Object} ModalProps
 * @property {boolean} [show=false] - Show modal
 * @property {'sm' | 'md' | 'lg' | 'xl'} [size='md'] - Modal size
 * @property {React.ReactNode} [children] - Modal content
 * @property {() => void} [onHide] - Hide callback
 * @property {() => void} [onExited] - Exited callback
 * @property {() => boolean} [onExiting] - Exiting callback
 * @property {() => boolean} [onEnter] - Enter callback
 * @property {() => void} [onEntered] - Entered callback
 * @property {string} [className=''] - Additional CSS class
 * @property {boolean} [backdrop=true] - Show backdrop
 * @property {boolean} [restoreFocus=true] - Restore focus on close
 * @property {boolean} [keyboard=true] - Close on ESC key
 * @property {Object} [style] - Custom styles
 * @property {HTMLElement} [container] - Container element
 * @property {string | number} [height='fit-content'] - Modal height
 * @property {string} [animation=''] - Animation class
 * @property {boolean} [slim=false] - Slim modal style
 * @property {string} [backdropClassName=''] - Backdrop CSS class
 * @property {React.ReactNode} [closeButtonElement] - Custom close button
 */

const SSR = isServer();

export const modalSizeConfig = {
    sm: 300,
    md: 600,
    lg: 900,
    xl: 1140,
};

export const KEY_CODE = {
    enter: 13,
    esc: 27,
};

export function getStyle(style = {}, positions, containerHeight) {
    const { left, right, top, bottom } = positions;
    const width = `calc(100% - ${typeof left !== 'number' ? left : `${left}px`} - ${
        typeof right !== 'number' ? right : `${right}px`
    })`;
    const height =
        containerHeight ||
        `calc(100% - ${typeof top !== 'number' ? top : `${top}px`} - ${
            typeof bottom !== 'number' ? bottom : `${bottom}px`
        })`;

    return {
        ...style,
        ...{
            width,
            height,
        },
    };
}

/**
 * Modal component
 * @type {React.FC<ModalProps>}
 */
const Modal = props => {
    const {
        show = false,
        size = 'md',
        children = null,
        onHide = EMPTY_FUNCTION,
        onExited = EMPTY_FUNCTION,
        onExiting = DEFAULT_BOOL_FUNCTION,
        onEnter = DEFAULT_BOOL_FUNCTION,
        onEntered = EMPTY_FUNCTION,
        className = '',
        backdrop = true,
        restoreFocus = true,
        keyboard = true,
        style = EMPTY_OBJECT,
        container = null,
        height = 'fit-content',
        animation = '',
        slim = false,
        backdropClassName = '',
        closeButtonElement: userCloseButtonElement,
    } = props;

    let ModalHeader = null;
    let ModalFooter = null;
    let ModalBody = null;
    if (isObject(children) && children.type?.displayName === 'ModalBody') {
        ModalBody = children;
    } else {
        children?.forEach(element => {
            if (element && element.type?.displayName === 'ModalHeader' && element.props.children !== null) {
                ModalHeader = element;
            } else if (element && element.type?.displayName === 'ModalFooter' && element.props.children !== null) {
                ModalFooter = element;
            } else if (element && element.type?.displayName === 'ModalBody' && element.props.children !== null) {
                ModalBody = element;
            }
        });
    }

    const headerClassName = ModalHeader?.props?.className || 'txn--padding-vertical txn--padding-horizontal-4';

    const overlayModalProps = {
        top: 30,
        bottom: 30,
        left: `calc((100% - ${modalSizeConfig[size]}px) / 2)`,
        right: `calc((100% - ${modalSizeConfig[size]}px) / 2)`,
    };

    let previousElement = null;

    const onBeforeOpen = () => {
        if (restoreFocus) {
            previousElement = document.activeElement || document.body;
        }
        onEnter();
        return true;
    };

    const [modalOpen, setModalOpen] = useState(false);

    const modalRef = useRef();
    const isClosing = useRef(false);

    const onCloseModal = () => {
        if (previousElement) {
            previousElement.focus();
            previousElement = null;
        }
        onHide();
        onExited();
    };
    const onClose = () => {
        isClosing.current = true;

        const shouldClose = onExiting();

        if (!shouldClose) {
            isClosing.current = false;
            return;
        }
        setModalOpen(false);
    };

    const handleKey = event => {
        // Escape
        if (backdrop !== 'static' && event.keyCode === KEY_CODE.esc && document.activeElement === modalRef.current) {
            onClose();
        }
    };

    const checkOnClose = () => {
        if (!modalOpen) {
            // Checking if there any Overlay or Modal is present in the body, before making body overflow visible.
            const overlay = document.querySelector('.comp-txn-overlay');
            const modal = document.querySelector('.comp-txn-modal');
            if (!overlay && !modal) document.body.style.overflowY = 'visible';
            if (keyboard) {
                document.removeEventListener('keydown', handleKey, false);
            }

            onCloseModal();
            isClosing.current = false;
        }
    };

    const checkOnOpen = () => {
        if (modalOpen) {
            document.body.style.overflowY = 'hidden';
            if (keyboard) {
                document.addEventListener('keydown', handleKey, false);
            }

            onEntered();

            // Focus overlay
            if (modalRef.current) {
                modalRef.current.focus();
            }
        }
    };

    const onOpen = useCallback((state = true) => {
        const shouldOpen = onBeforeOpen();

        if (!shouldOpen) {
            return;
        }
        setModalOpen(state);
    }, []);

    useEffect(() => {
        if (modalOpen) {
            checkOnOpen();
        } else if (isClosing.current) {
            checkOnClose();
            isClosing.current = false;
        }
    }, [modalOpen]);

    useEffect(() => {
        // Handle open status toggle
        if (!modalOpen && show && !isClosing.current) {
            onOpen(show);
        } else if (modalOpen && !show && !isClosing.current) {
            onClose();
        }
    }, [show]);

    const closeButton = isExisty(ModalHeader?.props?.closeButton) ? ModalHeader?.props?.closeButton : true;
    const hideModalHeader = !isExisty(ModalHeader?.props?.children) && !closeButton;
    const bodyClassName = ModalBody?.props?.className || '';
    const [portalNode, setPortalNode] = useState(null);

    const closeButtonElement = (
        <div
            aria-label="Close Overlay"
            className={`comp-txn-modal-close txn--display-flex-row txn--flex-align-center txn--flex-justify-flex-end ${
                !ModalHeader && closeButton ? 'txn--position-absolute comp-txn-modal-noheader' : ''
            }`}
            role="button"
            tabIndex={0}
            onKeyPress={e => {
                if (e.which === KEY_CODE.enter) {
                    onClose();
                }
            }}
            onClick={onClose}>
            {userCloseButtonElement || <i className="txn--icon-cancel comp-txn-modal-close--icon" />}
        </div>
    );

    useEffect(() => {
        let p;
        if (!portalNode) {
            p = document.createElement('div');
            document.body.appendChild(p);
            const pn = !SSR ? container || p : null;
            setPortalNode(pn);
        }

        return () => {
            if (document.body.contains(p)) {
                document.body.removeChild(p);
                setPortalNode(null);
            }
            // Checking if there any Overlay or Modal is present in the body, before making body overflow visible.
            const overlay = document.querySelector('.comp-txn-overlay');
            const modal = document.querySelector('.comp-txn-modal');
            if (!overlay && !modal) document.body.style.overflowY = 'visible';
            if (keyboard) {
                document.removeEventListener('keydown', handleKey, false);
            }
        };
    }, []);

    const positions = overlayModalProps;

    const PortalElement = (
        <>
            {backdrop ? (
                <div
                    className={clsx(
                        'comp-txn-modal__backdrop',
                        'txn--position-fixed txn--full-width txn--full-height txn--overflow-hidden',
                        backdropClassName,
                    )}
                />
            ) : null}
            <div
                className="comp-txn-modal__dialog"
                role="presentation"
                onKeyDown={e => {
                    if (e.target.className.includes('comp-txn-modal') && e.keyCode === KEY_CODE.enter) {
                        onClose();
                    }
                }}
                onClick={e => {
                    if (e.target.className === 'comp-txn-modal__dialog' && backdrop !== 'static') onClose();
                }}>
                <div
                    style={getStyle(style, positions, height)}
                    className={clsx(
                        animation && `animated ${animation}`,
                        'comp-txn-modal',
                        'txn--background-color-white',
                        className,
                        'txn--display-flex-column txn--flex-justify-center',
                        'txn--border-radius-slg',
                    )}
                    role="presentation"
                    ref={modalRef}
                    tabIndex="-1">
                    {(!ModalHeader && closeButton) || hideModalHeader ? null : (
                        <div
                            className={clsx(
                                'comp-txn-modal__header txn--background-color-white',
                                headerClassName,
                                'txn--border-top-left-radius-slg txn--border-top-right-radius-slg',
                            )}>
                            <div
                                className={clsx(
                                    'comp-txn-modal-header-content',
                                    'txn--padding-vertical-4 txn--padding-horizontal',
                                    'txn--full-width',
                                    'txn--display-flex-row txn--flex-align-center',
                                )}>
                                {ModalHeader ? (
                                    <div className="comp-txn-modal__header-text txn--full-width">{ModalHeader}</div>
                                ) : null}
                                {closeButton ? closeButtonElement : null}
                            </div>
                        </div>
                    )}
                    <div
                        className={clsx(
                            'comp-txn-modal__body',
                            bodyClassName,
                            !ModalHeader && closeButton && 'txn--position-relative',
                            !ModalHeader && 'txn--border-top-left-radius-slg txn--border-top-right-radius-slg',
                            !ModalFooter && 'txn--border-bottom-left-radius-slg txn--border-bottom-right-radius-slg',
                        )}>
                        {!ModalHeader && closeButton ? closeButtonElement : null}
                        <div className={clsx('txn--horizontal-center txn--full-width', !slim && 'txn--padding-16')}>
                            {ModalBody}
                        </div>
                    </div>
                    {ModalFooter ? (
                        <div
                            className={clsx(
                                'txn--background-color-white txn--padding-16',
                                'txn--border-bottom-left-radius-slg txn--border-bottom-right-radius-slg',
                                'comp-txn-modal__footer',
                                ModalFooter?.props?.className,
                            )}>
                            <div className="txn--horizontal-center txn--full-width">{ModalFooter}</div>
                        </div>
                    ) : null}
                </div>
            </div>
        </>
    );

    return modalOpen && !SSR && portalNode ? ReactDOM.createPortal(PortalElement, portalNode) : null;
};

/**
 * Modal wrapper with ClientProperties and forwardRef support
 * @type {React.ForwardRefExoticComponent<ModalProps & React.RefAttributes<any>>}
 */
const modalWrapper = ({ ref, ...props }) => (
    <ClientProperties>
        <Modal {...props} forwardRef={ref} />
    </ClientProperties>
);

export default modalWrapper;
