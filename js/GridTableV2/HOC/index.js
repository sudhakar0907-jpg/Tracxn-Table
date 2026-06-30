/**
 * HOC
 */
import { withLazyHoc } from '../../../components/ReactLazyImport';

/**
 * @template P
 * @typedef {(Component: React.ComponentType<P>, ...restParams: any[]) => React.ForwardRefExoticComponent<React.PropsWithoutRef<P> & React.RefAttributes<any>>} LazyHoc
 */

// Webpack "dynamic" import
const loader = (f, type = 'jsx') => {
    const ext = process.env.LIBRARY ? 'js' : type;
    return import(`./lazy/${f}.${ext}`);
};

/** @type {LazyHoc<import('./lazy/withFillAvailableHeightCheck').WithFillAvailableHeightCheckProps>} */
export const withFillAvailableHeightCheck = withLazyHoc({
    name: 'withFillAvailableHeightCheck',
    loader,
});
/** @type {LazyHoc<import('./lazy/withSplitRows').WithSplitRowsProps>} */
export const withSplitRows = withLazyHoc({ name: 'withSplitRows', loader });
/** @type {LazyHoc<import('./lazy/withLegends').WithLegendsProps>} */
export const withLegends = withLazyHoc({ name: 'withLegends', loader });
/** @type {LazyHoc<import('./lazy/withCustomizableOptions/withCustomizableOptions').WithCustomizableOptionsProps>} */
export const withCustomizableOptions = withLazyHoc({
    name: 'withCustomizableOptions',
    loader: f => loader(f, 'js'),
});
/** @type {LazyHoc<import('./lazy/Taxonomy/Taxonomy').WithTaxonomyProps>} */
export const withTaxonomy = withLazyHoc({ name: 'withTaxonomy', loader: f => loader(f, 'js') });
/** @type {LazyHoc<import('./lazy/withCheckbox/withCheckbox').WithCheckboxProps>} */
export const withCheckbox = withLazyHoc({ name: 'withCheckbox', loader: f => loader(f, 'js') });
/** @type {LazyHoc<import('./lazy/withHighlightRows').WithHighlightRowsProps>} */
export const withHighlightRows = withLazyHoc({ name: 'withHighlightRows', loader });
/** @type {LazyHoc<import('./lazy/withSerialNumber').WithSerialNumberProps>} */
export const withSerialNumber = withLazyHoc({ name: 'withSerialNumber', loader });
/** @type {LazyHoc<import('./lazy/withCustomNode').WithCustomNodeProps>} */
export const withCustomNode = withLazyHoc({ name: 'withCustomNode', loader });
