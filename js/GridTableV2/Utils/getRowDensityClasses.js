export default ({ rowDensity, slim }) => {
    if (slim || rowDensity === 'compact') return 'txn--padding-horizontal txn--padding-vertical-2';
    if (rowDensity === 'relaxed') return 'txn--padding';
    return 'txn--padding-horizontal txn--padding-vertical-4';
};
