import FakeTaxonomyData from '../../../../FakeData/FakeTaxonomyData';
import GridTable from '../../../GridTable';
import { withCustomizableOptions, withLegends, withTaxonomy } from '../../index';

let Table = GridTable;
Table = withLegends(Table);
Table = withCustomizableOptions(Table);
// Make sure taxonomy is the last HOC you add, because this takes different row data structure,
// converts to grid table understandable row structure and forwards it to gridtable
Table = withTaxonomy(Table);

const data = FakeTaxonomyData.rowData;

const columns = [
    {
        key: 'id',
        name: 'ID',
        width: '1r', // Number(px)/Ratio (Eg: 100/'1r'/'5r' etc)
        minWidth: 30, // Number(px)
        maxWidth: 300, // Number(px)
        hidden: false,
        headerCellLayout: {
            textAlign: 'left', // Align header contents to ('center', 'left', 'right')
            verticalAlign: 'top', // Align header contents to ('middle', 'top', 'bottom')
            truncateText: true, // Default `true`
        },
        rowCellLayout: {
            textAlign: 'left', // Align row contents to ('center', 'left', 'right')
            verticalAlign: 'top', // Align row contents to ('middle', 'top', 'bottom')
            truncateText: true, // Default `true`
        },
        // eslint-disable-next-line react/prop-types
        rowCellRenderer: ({ rowCell }) => (
            <p className="txn--text-truncate" title={rowCell}>
                {rowCell}
            </p>
        ),
    },
    {
        name: 'Name',
        key: 'name',
        width: '2r',
        minWidth: 120,
        hidden: false,
        sticky: true,
        // columns: [
        //     {
        //         key: 'preRoundHolding',
        //         name: 'Pre holding',
        //         width: '1r',
        //         minWidth: 60,
        //         hidden: false,
        //     },
        //     {
        //         key: 'postRoundHolding',
        //         name: 'Post holding',
        //         width: '1r',
        //         minWidth: 60,
        //         hidden: false,
        //     },
        // ],
    },
    {
        key: 'fullName',
        name: 'Full Name',
        width: '2r',
        minWidth: 150,
        hidden: false,
        // Adds icon dropdown to column header with the provided options
        // Triggers `onHeaderMenuItemSelect` on item click
        headerMenuItems: [
            {
                value: { type: 'SORT', key: 'ASC' },
                label: 'Sort 0-9',
                icon: 'fa-solid fa-arrow-down-short-wide',
                cursor: 'no-drop',
                active: true,
            },
            {
                value: { type: 'SORT', key: 'DESC' },
                label: 'Sort 9-0',
                icon: 'fa-solid fa-arrow-down-wide-short',
            },
            {
                value: { type: 'FILTER', key: 'totalFunding' },
                label: 'Filter',
                icon: 'fa-filter',
            },
        ],
    },
];

export default props => <Table {...props} height={null} rows={data} columns={columns} />;
