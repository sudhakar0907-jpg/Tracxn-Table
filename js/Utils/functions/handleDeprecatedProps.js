/**
 * Returns an object containing deprecated key-value pairs from the input props object.
 * If findOnly is true, only the first deprecated key is returned.
 * Otherwise, returns all deprecated props along with valid props.
 *
 * @param {Object} options - An object containing deprecatedKeys, findOnly, and props.
 * @param {Array} options.deprecatedKeys - An array of keys to check for deprecation.
 * @param {boolean} [options.findOnly=true] - A flag to determine if only the first deprecated key should be found.
 * @param {Object} options.props - The object containing props to check for deprecation.
 * @returns {Object} - An object containing deprecated key-value pairs and valid props based on the input.
 */
export default ({ deprecatedKeys, findOnly = true, props }) => {
    const deprecatedKey = deprecatedKeys.find(prop => props[prop]);

    if (!deprecatedKey) return {};
    if (findOnly) return { deprecatedKey };

    const { deprecatedProps, validProps } = Object.keys(props).reduce(
        (acc, curr) => {
            if (deprecatedKeys.indexOf(curr) !== -1) acc.deprecatedProps[curr] = props[curr];
            else acc.validProps[curr] = props[curr];

            return acc;
        },
        { deprecatedProps: {}, validProps: {} },
    );

    return { deprecatedKey, deprecatedProps, validProps };
};
