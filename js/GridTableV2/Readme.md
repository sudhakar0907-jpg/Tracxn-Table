# Grid Table

## Aliases

-   `Header` is sometime referred as `Columns`

```
const rows = [
    {
        name: "Lawrence",
        email: "lawrence@law.rn",
        emailDomain: "law.rn",
        isFreeEmail: false,
        location: "Bangalore",
        cardNumber: "1234 5478 1234 5478", // Can be a array if using a split row feature
        zipCode: "123 456"
    },
    ...
]
```

```
const columns = [
    {
        key: 'name',
        name: 'User Name',
        width: '1r', // Number(px)/Ratio (Eg: 100/'1r'/'5r' etc)
        minWidth: 30, // Number(px)
        maxWidth: 300, // Number(px)
        sticky: true, // Stick all column(s) till this column(Only top level column(s) can be sticky), use wisely, as it might cover entire screen in mobile devices
        hidden: false,
        headerCellLayout: {
            textAlign: 'left', // Align header contents to ('center', 'left', 'right')
            verticalAlign: 'middle', // Align header contents to ('middle', 'top', 'bottom')
            truncateText: true // Default `true`
        },
        rowCellLayout: {
            textAlign: 'left', // Align row contents to ('center', 'left', 'right')
            verticalAlign: 'middle', // Align row contents to ('middle', 'top', 'bottom')
            truncateText: true // Default `true`
        },
        headerCellRenderer: props => props.headerCell,
        rowCellRenderer: props => <a href="https://tracxn.com">{props.rowCell}</a>,
        highlightHeaderCell: true, // Add header cell box shadow & change the background color to #dfe6ec
    },
    {
        key: 'email',
        name: 'User Email',
        width: '4r',
        minWidth: 250,
        hidden: false,
        columns: [
            {
                key: 'emailDomain',
                name: 'Email Domain',
                width: '1r',
                minWidth: 125,
                hidden: false
            },
            {
                key: 'isFreeEmail',
                name: 'Is Free Email Domain',
                width: '1r',
                minWidth: 125,
                hidden: false
            },
        ],
    },
    ...
]
```

### Renderer Props

-   Row cell renderer prop(function), pass it in column configuration if you want to customize table row cell rendering

```
const columns = [
    {
        ...
        rowCellRenderer: ({headerCellIndex, headerCell, columns, rowIndex, rowCell, row}) => <a href="javascript:;">{rowCell}</a>,
    },
    ...
]
```

-   Row renderer prop(function), pass it to table if you want to customize table row rendering

```
rowRenderer: ({row, index: idx, slim, columns}) => {
    const className = slim ? 'txn--padding-xxs' : 'txn--padding txn--padding-top-8 txn--padding-bottom-8';

    // Make sure you add className `rowCellClassName` from column config to each top level divs
    return (
        <Fragment>
            {columns.map(({ key, width, rowCellRenderer: RowCellRenderer, rowCellClassName, rowCellLayoutClassName, rowCellLayout }, i) => (
                <div
                    className={`${className} ${rowCellClassName} ${rowCellLayoutClassName} comp--gridtable__row-cell`} key={key}>
                    {RowCellRenderer ? (
                        <RowCellRenderer
                            rowIndex={idx}
                            headerCellIndex={i}
                            headerCell={columns[i]}
                            columns={columns}
                            rowCell={row[key]}
                            row={row}
                        />
                    ) : (
                        <p className={rowCellLayout.truncateText ? "txn--text-truncate" : ""} title={row[key]}>
                            {row[key]}
                        </p>
                    )}
                </div>
            ))}
        </Fragment>
    );
}
```

### Props

-   Check `propTypes` in `./GridTable.js`

### HOC

-   Check `./HOC`

### Utils

-   Check if GridTable/browser supports sticky position using `GridTable.stickySupported`
-   Check `./Utils`

### Usage

```jsx
// Finite table with fill content in available height(with scroll):
<GridTable
    rows={rows}
    columns={columns}
    totalRows={100}
    fillAvailableHeight
    rowClassName="txn--background-color-bunting" // add css class to each row(optional)
    onRowClick={({ row, idx, columns, slim, event}) => {}} // Add onRowClick listener
/>

// Each column can have minWidth, maxWidth and width as ratio or px
// By default User can resize all columns to smallest size and table resized to smaller width than available width
// This is the default behavior 👆
// if you want last column to stretch to fill the available width use `stretchLastColumnToFillRemainingWidth`
<GridTable
    rows={rows}
    columns={columns}
    totalRows={100}
    stretchLastColumnToFillRemainingWidth
/>

// Finite table with auto expanding content, basically behave as normal html table(no scroll, provide height as null):
<GridTable
    rows={rows}
    columns={columns}
    totalRows={100}
    height={null}
/>

// Basic infinite scroll(Check fetchMoreRows)
// You are required to maintain and update own copy of rows
class GridTableDemo extends Component {
    state = {
        rows: [],
        loadingData: false,
    };
    getNewRows = async (from = 0) => {
        /**
         * Fetch new rows data from store or fetch call here
         */
        const newRows = await getNewRows(from);

        this.setState({
            rows: [...this.state.rows, ...newRows],
            loadingData: false,
        })
    }
    fetchMoreRows = async (pageNumber = 0) => {
        const { loadingData, rows } = this.state;
        const perPageItems = 20;

        if (loadingData) {
            return;
        }

        this.setState({
            loadingData: true,
        }, () => this.getNewRows(pageNumber * perPageItems));
    }
    render() {
        return <GridTable
            rows={rows}
            columns={columns}
            totalRows={1000}
            fetchMoreRows={this.fetchMoreRows}
        />
    }
}

// Infinite scroll with fill available height:
<GridTable
    rows={rows}
    columns={columns}
    totalRows={1000}
    fetchMoreRows={this.fetchMoreRows}
    fillAvailableHeight
/>

// Infinite scroll in 500px height container:
<GridTable
    rows={rows}
    columns={columns}
    totalRows={1000}
    height={500}
    fetchMoreRows={this.fetchMoreRows}
/>

// Infinite scroll with window scroll(No need to use fillAvailableHeight):
<GridTable
    rows={rows}
    columns={columns}
    totalRows={1000}
    fetchMoreRows={this.fetchMoreRows}
    useWindowScroll
/>

// Infinite scroll with custom scroll container(Like when table is used in overlay, pass overlay container node):
/**
 * If the custom scroll container is provided(using document.get...())
 * Most of the time in first render, parent node reference is not available
 *
 * To fix this, Let the parent mount in first render & then render the child in next render,
 * so that parent node reference is available to child
 */
class GridTableDemo extends Component {
    state = {
        ...
        scrollNodeAvailable: false,
    };
    componentDidMount() {
        // eslint-disable-next-line react/no-did-mount-set-state
        this.setState({ scrollNodeAvailable: true });
    }
    render() {
        ...
        /**
            // If using Overlay
            <Overlay open>
                {this.state.scrollNodeAvailable ? (
                    <GridTable
                        rows={rows}
                        columns={columns}
                        totalRows={1000}
                        height={500}
                        fetchMoreRows={this.fetchMoreRows}
                        scrollParent={document.querySelectorAll('.comp-txn-overlay__content ')[0]}
                    />
                ) : null}
            </Overlay>
        */
        return (
            <div style={{ overflow: 'auto', height: 500 }} id="overlay-container">
                {this.state.scrollNodeAvailable ? (
                    <GridTable
                        rows={rows}
                        columns={columns}
                        totalRows={1000}
                        fetchMoreRows={this.fetchMoreRows}
                        scrollParent={document.getElementById('overlay-container')}
                    />
                ) : null}
            </div>
        );
    }
}

// Tiny table with two columns and limited width occupying table(Check `maxWidth` property in both columns, table will take max 350px width)
// also you can pass `gridClassName="txn--display-inline-block"` to make table render inline with other contents
const columns =  [
    {
        key: 'id',
        name: '#',
        width: '1r', // Number(px)/Ratio (Eg: 100/'1r'/'5r' etc)
        minWidth: 30, // Number(px)
        maxWidth: 100, // Number(px)
        hidden: false,
    },
    {
        key: 'name',
        name: 'User Name',
        width: '1r',
        minWidth: 100,
        maxWidth: 150, // Number(px)
        hidden: false,
    },
];
<GridTable
    rows={rows}
    columns={columns}
    totalRows={100}
    height={null}
/>

// Table with sticky column(s)
const columns =  [
    {
        key: 'id',
        name: '#',
        width: '1r',
        minWidth: 30,
        maxWidth: 100,
        hidden: false,
    },
    {
        key: 'name',
        name: 'User Name',
        width: '1r',
        minWidth: 100,
        maxWidth: 150,
        hidden: false,
        sticky: true, // <-- Stick all column(s) till this column, First two columns will be sticky(Only top level column(s) can be sticky)
    },
    {
        key: 'location',
        name: 'Location',
        width: '5r',
        minWidth: 150,
        hidden: false,
    },
];
<GridTable
    rows={rows}
    columns={columns}
    totalRows={100}
    height={null}
/>

// Table with split rows(Currently doesn't support nested rows)
// For the split row column cell, Row cell data should be a array
const columns =  [
    {
        key: 'id',
        name: '#',
        width: '1r',
        minWidth: 30,
        maxWidth: 100,
        hidden: false,
    },
    {
        key: 'name',
        name: 'User Name',
        width: '1r',
        minWidth: 100,
        maxWidth: 150,
        hidden: false,
    },
    {
        key: 'location',
        name: 'Location',
        width: '5r',
        minWidth: 150,
        hidden: false,
        splitRows: true, // Show split rows in this column
    },
];
const rows = [
    {
        name: Faker.name.findName(),
        location: [Faker.address.country(), Faker.address.country(), Faker.address.country()], // <-- Row cell data should be a array
    }
]
// Wrap grid table in HOC
import withSplitRows from './HOC/withSplitRows';
const GridWithSplitRows = withSplitRows(GridTable);
<GridWithSplitRows
    rows={rows}
    columns={columns}
    totalRows={1000}
    height={500}
    fetchMoreRows={this.fetchMoreRows}
/>

// Disable sticky columns (Currently window/custom scroll container doesn't support sticky columns)
<GridTable
    rows={rows}
    columns={columns}
    stickyHeader={false}
    totalRows={1000}
    fetchMoreRows={this.fetchMoreRows}
/>

// Grid with section header(Split row supported)
const rows = [
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
        rowConfig: {
            sectionHeader: Faker.address.country(), // <-- Can be a text
        },
    },
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
    },
    ...(n items),
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
        rowConfig: {
            sectionHeader: <div>
                {Faker.address.country()}
                <span className="text-muted">({Faker.phone.phoneNumber()})</span>
            </div>, // <-- Can also be a node
        },
    },
]
<GridTable
    rows={rows}
    columns={columns}
    totalRows={1000}
    height={500}
    fetchMoreRows={this.fetchMoreRows}
/>


// Grid table with legends
//    - Can be used with section header and vice-versa
//    - Also works for nested columns/rows
// Define legend map(Map of legend name vs background color)
const legendMap = {
    Target: '#AAAB2F',
    Comparable: '#E4BAA8',
    Others: '#BEACD1',
    Split: '#AEA071',
};

const rows = [
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
        rowConfig: {
            legend: { name: 'Target' }, // <-- Add `Target` legend color to `name` column of this row
        },
    },
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
    },
    ...(n items),
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
        rowConfig: {
            legend: { name: 'Target', email: 'Comparable', zipCode: 'Others' }, // <-- Add `Target` legend color to `name` column, `Comparable` to `email` column and `Others` to `zipCode` column to only this row
            sectionHeader: Faker.address.country(), // <-- Also add section header to this row
        },
    },
]
// Wrap grid table in HOC
import withLegends from './HOC/withLegends';
const GridWithLegends = withLegends(GridTable);
<GridWithLegends
    rows={rows}
    columns={columns}
    totalRows={1000}
    height={500}
    fetchMoreRows={this.fetchMoreRows}
    legendMapping={legendMap}
/>

// Grid table with checkbox rows(Currently doesn't support nested rows)
// For add the checkbox in first column to select the row or all rows
const rows = [
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
        rowConfig: {
            selected: true
        },
    },
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
    },
    ...(n items),
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
        rowConfig: {
            selected: true
        },
    },
]
// Wrap grid table in HOC
import withCheckbox from './HOC/withCheckbox';
const GridWithLegends = withCheckbox(GridTable);
<GridWithCheckbox
    rows={rows}
    columns={columns}
    totalRows={1000}
    height={500}
    fetchMoreRows={this.fetchMoreRows}
/>

// Grid table with serial number rows(Currently doesn't support nested rows)
// For add the row serial number in first column
const rows = [
    {
        name: Faker.name.findName(),
        location: Faker.address.country()
    },
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
    },
    ...(n items),
    {
        name: Faker.name.findName(),
        location: Faker.address.country()
    },
]
// Wrap grid table in HOC
import withSerialNumber from './HOC/withSerialNumber';
const GridWithLegends = withSerialNumber(GridTable);
<GridWithSerialNumber
    rows={rows}
    columns={columns}
    totalRows={1000}
    height={500}
    fetchMoreRows={this.fetchMoreRows}
/>

// Grid table with highlight rows (Currently doesn't support nested rows)
// For add the left border in first column and changed background color for highlighted row
const rows = [
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
        rowConfig: {
            highlight: true
        },
    },
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
    },
    ...(n items),
    {
        name: Faker.name.findName(),
        location: Faker.address.country(),
         rowConfig: {
            highlight: true
        },
    },
]
// Wrap grid table in HOC
import withHighlightRows from './HOC/withHighlightRows';
const GridWithHighlightRows = withHighlightRows(GridTable);
<GridWithHighlightRows
    rows={rows}
    columns={columns}
    totalRows={1000}
    height={500}
    fetchMoreRows={this.fetchMoreRows}
/>

// Grid table with columns customizer
// You can also mix it with Legends and/or section headers
import withCustomizableOptions from './HOC/withCustomizableOptions/withCustomizableOptions';
const GridwithCustomizableOptions = withCustomizableOptions(GridTable);
<GridwithCustomizableOptions
    rows={rows}
    columns={columns}
    totalRows={1000}
    height={500}
    fetchMoreRows={this.fetchMoreRows}
    // This columns will always be visible, even if it was hidden by default
    customizerAlwaysVisibleColumnKeys={['fundingAmount']}
    // Show freeze/unfreeze menu items on each column - default `true`
    customizerShowFreezeMenuItem={true}
    customizerOnCustomize={({
        selectedKeys,
        reOrderKeys,
        oldSelectedKeys,
        oldReOrderKeys,
        freezeIndex,
        isReset,
        isSaved,
    }) =>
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
        console.log({ stickyIndex, oldStickyIndex, stickyItem, oldStickyItem })
    }
/>

```

### Good to have features (TODO)

```jsx
// Stick columns to some other position while using window/custom scroll container
// Eg: when window/custom scroll container(assume there are other contents above table) is scrolling,
//     stick columns below site header(i.e when column reaches the stickyHeaderTopOffset)
// Window
<GridTable
    rows={rows}
    columns={columns}
    useWindowScroll
    stickyHeaderTopOffset={100}
    totalRows={1000}
    fetchMoreRows={this.fetchMoreRows}
/>
// Or custom scroll container
 <div style={{ overflow: 'auto', height: 500, paddingTop: 100 }} id="overlay-container">
    {this.state.scrollNodeAvailable ? (
        <GridTable
            rows={rows}
            columns={columns}
            totalRows={1000}
            fetchMoreRows={this.fetchMoreRows}
            stickyHeaderTopOffset={50}
            scrollParent={document.getElementById('overlay-container')}
        />
    ) : null}
</div>


// Display column menu(icon drop down), also use `highlightHeaderCell` to highlight specific column header cell
// Clicked item will be returned in `onHeaderMenuItemSelect` handler
const columns =  [
    {
        ...
    },
    {
        ...
        highlightHeaderCell: true, // Add header cell box shadow & change the background color to #dfe6ec
        // Adds icon dropdown to column header with the provided options
        // Triggers `onHeaderMenuItemSelect` on item click
        headerMenuItems: [
            {
                value: { type: 'SORT', key: 'ASC' },
                label: 'Sort 0-9',
                icon: 'fa-sort-amount-asc',
                cursor: 'no-drop',
                active: true,
            },
            {
                value: { type: 'SORT', key: 'DESC' },
                label: 'Sort 9-0',
                icon: 'fa-sort-amount-desc',
            },
            {
                value: { type: 'FILTER', key: 'totalFunding' },
                label: 'Filter',
                icon: 'fa-filter',
            },
        ],
    },
    {
        ...
    },
];
<GridTable
    rows={rows}
    columns={columns}
    totalRows={1000}
    fetchMoreRows={this.fetchMoreRows}
    onHeaderMenuItemSelect={
        ({ item, headerCell, headerCellIndex, columns: cols }) =>
            console.log(item, headerCell, headerCellIndex, cols) // eslint-disable-line no-console
    }
/>

// Grid no row renderer(Show message when no row data is available)
<GridTable
    rows={[]}
    totalRows={0}
    columns={columns}
    fetchMoreRows={this.fetchMoreRows}
    noRowRenderer={() => <div>No data available</div>}
/>
```

## Taxonomy

Taxonomy component is provided as HOC over GridTable, taxonomy HOC can be used with other HOC's(like customizer, legends etc).

Note: splitRows HOC not tested!

It accepts all GridTable props, in addition to that, it accepts some more props(check [here](./HOC/Taxonomy/Taxonomy.js))

Columns structure is same as GridTable.
Rows structure is and object of ids and values(with parentKey and id keys).

Warning: Current implementation has performance issues for large number of rows(like 1000+), this will be fixed in future versions.

```jsx
const rows = {
    "id1": {
        id: "id1",
        ...
        parentKey: null
    },
    "id2": {
        id: "id2",
        ...
        parentKey: "id1"
    }
}
```

### Taxonomy Usage

```jsx
import withCustomizableOptions from '../withCustomizableOptions/withCustomizableOptions'; // Optional
import withTaxonomy from './Taxonomy';

let Table = GridTable;
Table = withCustomizableOptions(Table);  // Optional
// Make sure taxonomy is the last HOC you add, because this takes different row data structure,
// converts to grid table understandable row structure and forwards it to gridtable
Table = withTaxonomy(Table);

<Table height={null} rows={data} columns={columns}>
```

You can open taxonomy tree up to certain level in all rows or for in some specific rows. pass `taxonomyDefaultExpandOptions` prop to configure it.

```jsx
import withTaxonomy from './Taxonomy';

let Table = GridTable;
// Make sure taxonomy is the last HOC you add, because this takes different row data structure,
// converts to grid table understandable row structure and forwards it to gridtable
Table = withTaxonomy(Table);

// This will open all rows up to 2 levels and row with id "id2" up to 3 levels
const treeOpenConfig = {
    /**
     * Open all nodes of tree up to specified level
     * You can also combine this option with other options
     */
    openTreeUpToLevel: 2,
    /**
     * Open certain Id(s) to specific level
     * Basically a key value pairs of ID and level, eg: {'afd12d1': 2}
     *
     * You can open entire tree for certain IDs by passing larger numbers like {'afd12d1': Number.MAX_SAFE_INTEGER}
     */
    openTreeUpToLevelForIds: {
        "id2": 3
    },
}

<Table height={null} rows={data} columns={columns} taxonomyDefaultExpandOptions={treeOpenConfig} >

```
