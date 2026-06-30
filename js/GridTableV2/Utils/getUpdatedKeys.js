import keyBy from 'lodash/keyBy';

/**
 * Returns updated and new keys based on previous and next columns along with reorder keys.
 *
 * @param {Object} params - Object containing prevColumns, nextColumns, and reorderKeys arrays.
 * @returns {Object} Object with updatedReorderKeys and newColumnsKeys arrays.
 * 
 * Example Usage:
 * 
 * const prevColumns = [{ key: 'name' }, { key: 'age' }];
 * const nextColumns = [{ key: 'name' }, { key: 'age' }, { key: 'address' }];
 * const reorderKeys = ['name', 'age'];

 * const result = getUpdatedKeys({ prevColumns, nextColumns, reorderKeys });
 *
 * console.log(result);
 * Output: { updatedReorderKeys: ['name', 'age'], newColumnsKeys: ['address'] }
 */
const getUpdatedKeys = ({ prevColumns = [], nextColumns = [], reorderKeys = [] }) => {
    const prevColumnsMap = keyBy(prevColumns, 'key');
    const nextColumnsMap = keyBy(nextColumns, 'key');

    const updatedReorderKeys = [];

    const reorderKeysMap = reorderKeys.reduce((acc, curr, index) => {
        acc[curr] = index;
        if (nextColumnsMap[curr]) updatedReorderKeys.push(curr);
        return acc;
    }, {});

    const newColumnsKeys = nextColumns.reduce((acc, curr) => {
        const { key } = curr;
        if (!prevColumnsMap[key] && !reorderKeysMap[key]) acc.push(key);
        return acc;
    }, []);

    return { updatedReorderKeys, newColumnsKeys };
};

export default getUpdatedKeys;
