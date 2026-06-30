import MultiLineTruncate from '../../MultiLineTruncate/MultiLineTruncate';

const DefaultHeaderCellRenderer = ({ slim = false, name = '', truncateText = true }) => {
    if (!truncateText) {
        return (
            <p title={name} className="txn--full-width">
                {name}
            </p>
        );
    }

    if (slim || truncateText === 1) {
        return (
            <p title={name} className="txn--text-truncate">
                {name}
            </p>
        );
    }

    return (
        <span title={name} className="txn--full-width">
            <MultiLineTruncate text={name} lines={typeof truncateText === 'number' ? truncateText : 2} />
        </span>
    );
};

export default DefaultHeaderCellRenderer;
