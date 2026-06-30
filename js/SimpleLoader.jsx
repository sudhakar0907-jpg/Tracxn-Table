import '../stylesheets/SimpleLoader.scss';

/**
 * SimpleLoader component - Minimalist loading indicator with animated circle
 * @type {React.FC<{}>}
 */
const SimpleLoader = () => (
    <div className="comp-elastic-loader txn--display-flex-row txn--flex-justify-center txn--margin-vertical">
        <div className="comp-elastic-loader__circle txn--background-color-white txn--border-radius-round" />
    </div>
);

export default SimpleLoader;
