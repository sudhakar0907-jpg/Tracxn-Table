/**
 * @typedef {Object} LoaderProps
 * @property {boolean} [show=true] - Whether to show the loader
 * @property {string} [alt] - Alt text for loader image
 */

/**
 * Loader component - Simple loading indicator with animated GIF
 * @type {React.FC<LoaderProps & React.HTMLAttributes<HTMLDivElement>>}
 */
const Loader = props => {
    const { show = true, alt = '', ...rest } = props;

    if (show) {
        return (
            <div className="loader text-center" {...rest}>
                <img
                    alt={alt}
                    src="https://cdn.tracxn.com/images/static/tracking_load.gif"
                    draggable="false"
                    style={{ height: '15px' }}
                />
            </div>
        );
    }

    return null;
};

export default Loader;
