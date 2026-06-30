const getOrderedColumns = (columns, order) => {
    const colsMap = columns.reduce((prev, curr) => {
        const acc = prev;

        if (order.includes(curr.key)) {
            acc[curr.key] = curr;
        }

        return acc;
    }, {});

    return order
        .map(k => colsMap[k])
        .map(c => (c ? { ...c, hidden: false } : null))
        .filter(k => k !== null);
};

export default getOrderedColumns;
