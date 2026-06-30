import { createContext, useContext } from 'react';

export const PopperContext = createContext(null);

export function usePopperContext() {
    const ctx = useContext(PopperContext);

    if (!ctx) {
        throw new Error('Popper components must be used within <Popper.Manager>');
    }

    return ctx;
}
