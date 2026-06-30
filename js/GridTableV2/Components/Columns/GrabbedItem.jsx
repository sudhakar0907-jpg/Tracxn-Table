const GrabbedItem = props => {
    const { column: { name } = {} } = props;

    return (
        <div className="comp--gridtable__column-cell-grabbed txn--padding-horizontal txn--display-flex-row txn--flex-align-center">
            {name}
        </div>
    );
};

export default GrabbedItem;
