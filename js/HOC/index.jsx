/**
 * HOC
 */
import { withLazyHoc } from '../../components/ReactLazyImport';

// Webpack "dynamic" import
const loader = f => {
    const ext = process.env.LIBRARY ? 'js' : 'jsx';
    return import(`./lazy/${f}.${ext}`);
};

export const withAvailableHeight = withLazyHoc({ name: 'withAvailableHeight', loader });
export const withAvailableWidth = withLazyHoc({ name: 'withAvailableWidth', loader });
export const withTooltip = withLazyHoc({ name: 'withTooltip', loader });
