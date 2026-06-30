import { lazy, Suspense } from 'react';

const ReactLazyImport = ({ loader, placeholder: Placeholder = () => null, name }) => {
    const Component = lazy(loader);

    function LoadComponent(props) {
        return (
            <Suspense fallback={<Placeholder />}>
                <Component {...props} />
            </Suspense>
        );
    }
    if (name) LoadComponent.displayName = `LoadComponent(${name})`;

    return LoadComponent;
};

/**
 * @param {{ name: any, loader: any, placeholder?: () => any }} options
 * @returns {<P>(Component: React.ComponentType<P>, ...restParams: any[]) => React.ComponentType<P & {ref?: React.Ref<any>}>}
 */
export const withLazyHoc = ({ name, loader, placeholder: Placeholder = () => null }) => {
    return function withHoc(Component, ...restParams) {
        const ComponentWithHoc = lazy(() =>
            loader(name).then(i => {
                const fn = typeof i?.default === 'function' ? i.default : i;
                return { default: fn(Component, ...restParams) };
            }),
        );

        const LoadComponentWithHoc = props => {
            return (
                <Suspense fallback={<Placeholder />}>
                    <ComponentWithHoc {...props} />
                </Suspense>
            );
        };
        if (name) LoadComponentWithHoc.displayName = `LoadComponentWithHoc(${name})`;
        return LoadComponentWithHoc;
    };
};

export default ReactLazyImport;
