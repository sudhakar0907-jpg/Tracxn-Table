export const defaultOptions = {
    /**
     * Open all nodes of tree up to specified level
     * You can also combine this option with other options
     */
    openTreeUpToLevel: 0,
    /**
     * Open certain Id(s) to specific level
     * Basically a key value pairs of ID and level, eg: {'afd12d1': 2}
     *
     * You can open entire tree for certain IDs by passing larger numbers like {'afd12d1': Number.MAX_SAFE_INTEGER}
     */
    openTreeUpToLevelForIds: {},
};

export const computedObjectKey = '_computedKeys';
