import { isServer } from '@tracxn/utils';
import { Suspense, lazy } from 'react';
import '../../stylesheets/MultiLineTruncate.scss';
import Loader from '../Loader';

/**
 * @typedef {Object} MultiLineTruncateProps
 * @property {number} [lines=2] - Number of lines to show before truncating
 * @property {React.ReactNode} [text] - Text or node content to be truncated
 * @property {string} [className] - Additional CSS classes
 */

// Adding isServer check because CSS is not available for Server side rendering
const SSR = isServer();
const result = !SSR && CSS.supports('-webkit-line-clamp:2');
const ResponsiveEllipsis = !result
    ? lazy(() => import(/* webpackChunkName: "MultiLineTruncateJs" */ './MultiLineTruncateJs'))
    : null;

/**
 * MultiLineTruncate component - Truncates text to specified number of lines
 * @type {React.FC<MultiLineTruncateProps & React.HTMLAttributes<HTMLDivElement>>}
 */
const MultiLineTruncate = props => {
    const { lines = 2, text = '', className = '', ...rest } = props;
    // https://github.com/xiaody/react-lines-ellipsis/issues/59
    const classNames = `txn--white-space-pre-wrap ${className} ${
        result ? 'comp--Multi-line-truncate--webkit-line-clamp' : ''
    }`;

    // return `null` for SSR because next js with react 17 does not support suspense
    if (SSR) return null;

    return (
        <>
            {result ? (
                <div className={classNames} {...rest} style={{ WebkitLineClamp: lines }}>
                    {text || ''}
                </div>
            ) : (
                <Suspense
                    fallback={
                        <div className="text-center text-muted">
                            <Loader show style={{ padding: '10px 0' }} />
                        </div>
                    }>
                    <ResponsiveEllipsis
                        className={classNames}
                        trimRight
                        basedOn="letters"
                        ellipsis="..."
                        {...rest}
                        text={text}
                        maxLine={lines}
                    />
                </Suspense>
            )}
        </>
    );
};

export default MultiLineTruncate;
