import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useState doesn't have callback function and it's asynchronous.
 * Using this hook you pass the callback function which runs after the state changes.
 */

const useStateWithCallback = initialValue => {
    const callbackRef = useRef(null);

    const [value, setValue] = useState(initialValue);

    useEffect(() => {
        if (callbackRef.current) {
            callbackRef.current(value);

            callbackRef.current = null;
        }
    }, [value]);

    const setStateWithCallback = useCallback((updatedValue, callback) => {
        callbackRef.current = callback;

        return setValue(updatedValue);
    }, []);

    return [value, setStateWithCallback];
};

export default useStateWithCallback;
