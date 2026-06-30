import { withTooltip } from '../../../../HOC';

const DisabledSortItem = withTooltip(
    ({ name }) => (
        <div
            style={{ cursor: 'no-drop' }}
            className="txn--border-alt txn--text-body txn--text-muted txn--background-color-black-haze txn--margin-bottom-4 txn--padding-horizontal txn--padding-vertical-8">
            {name}
        </div>
    ),
    'To reorder, unfreeze this column',
);

export default DisabledSortItem;
