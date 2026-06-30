import Faker from 'faker';
import { Component } from 'react';
import GridTable from './GridTable';
import { withLegends, withCustomizableOptions } from './HOC';

let Table = GridTable;
Table = withLegends(Table);
Table = withCustomizableOptions(Table);

const legendMap = {
    Target: '#AAAB2F',
    Comparable: '#E4BAA8',
    Others: '#BEACD1',
    Split: '#AEA071',
};

const getRows = (count = 1) =>
    new Array(count).fill(null).map((e, i) => ({
        name: Faker.name.findName(),
        email: Faker.internet.email(),
        emailDomain: Faker.internet.domainName(),
        phone: Faker.phone.phoneNumber(),
        location: Faker.address.country(),
        cardNumber: Faker.fake('{{phone.phoneNumber}}, {{phone.phoneNumber}}'),
        zipCode: Faker.address.zipCode(),
        rowConfig: {
            sectionHeader: i === 0 ? <span>{Faker.address.country()}</span> : null,
            legend:
                i % 20 === 0 ? { name: 'Target', email: 'Comparable', emailDomain: 'Split', zipCode: 'Others' } : null,
        },
    }));

const columns = [
    {
        key: 'id',
        name: '#',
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
        rowCellRenderer: ({ rowIndex }) => rowIndex + 1,
    },
    {
        key: 'name',
        name: 'User Name',
        width: '1r',
        minWidth: 50,
        maxWidth: 950, // Number(px)
        hidden: true,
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
    },
    {
        key: 'email',
        name: 'User Email',
        width: '3r',
        minWidth: 120,
        hidden: false,
        sticky: true,
        columns: [
            {
                key: 'emailDomain',
                name: 'Email Domain',
                width: '1r',
                minWidth: 60,
                hidden: false,
            },
            {
                key: 'phone',
                name: 'Phone Number',
                width: '1r',
                minWidth: 60,
                hidden: false,
            },
        ],
    },
    {
        key: 'location',
        name: 'Location',
        width: '5r',
        minWidth: 150,
        hidden: true,
        highlightHeaderCell: true, // Add box shadow in header cell and changes the background color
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
    {
        key: 'cardNumber',
        name: 'Card Number',
        width: '5r',
        minWidth: 150,
        hidden: true,
    },
    {
        key: 'zipCode',
        name: 'Zip Code',
        width: '3r',
        minWidth: 100,
        hidden: false,
    },
];

class GridTableDemo extends Component {
    state = {
        rows: [],
        loading: false,
        customizerAlwaysVisibleColumnKeys: ['location'],
    };

    componentDidMount() {
        setTimeout(() => this.setState({ customizerAlwaysVisibleColumnKeys: ['cardNumber'] }), 3000);
    }

    fetchMoreRows = () => {
        const { loading } = this.state;
        if (loading) return;

        this.setState({ loading: true });
        setTimeout(() => {
            this.setState(
                prevState => ({ rows: prevState.rows.concat(getRows(100)) }),
                () => {
                    this.setState({ loading: false });
                },
            );
        }, 250);
    };

    render() {
        const { rows, customizerAlwaysVisibleColumnKeys } = this.state;
        return (
            <Table
                rows={rows}
                columns={columns}
                totalRows={1000}
                height={500}
                fetchMoreRows={this.fetchMoreRows}
                legendMapping={legendMap}
                customizerAlwaysVisibleColumnKeys={customizerAlwaysVisibleColumnKeys}
                onHeaderMenuItemSelect={
                    ({ item, headerCell, headerCellIndex, columns: cols }) =>
                        console.log(item, headerCell, headerCellIndex, cols) // eslint-disable-line no-console
                }
                customizerOnCustomize={({
                    selectedKeys,
                    reOrderKeys,
                    oldSelectedKeys,
                    oldReOrderKeys,
                    freezeIndex,
                    isReset,
                    isSaved,
                }) =>
                    // eslint-disable-next-line no-console
                    console.log({
                        selectedKeys,
                        reOrderKeys,
                        oldSelectedKeys,
                        oldReOrderKeys,
                        freezeIndex,
                        isReset,
                        isSaved,
                    })
                }
                customizerOnStickyItemChange={({ stickyIndex, oldStickyIndex, stickyItem, oldStickyItem }) =>
                    // eslint-disable-next-line no-console
                    console.log({ stickyIndex, oldStickyIndex, stickyItem, oldStickyItem })
                }
            />
        );
    }
}

export default GridTableDemo;
