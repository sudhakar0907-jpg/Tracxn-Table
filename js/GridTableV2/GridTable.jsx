import { colors } from '@tracxn/pattern-base-variables';
import isEqual from 'lodash/isEqual';
import PropTypes from 'prop-types';
import { Component, createRef } from 'react';
import '../../stylesheets/GridTableV2/GridTable.scss';
import { withAvailableWidth } from '../HOC';
import clsx from '../Utils/functions/clsx';
import Columns from './Components/Columns/Columns';
import Rows from './Components/Rows/rows';
import { withFillAvailableHeightCheck } from './HOC';
import withHeaderMenuCheck from './HOC/withHeaderMenuCheck';
import defaultInfiniteScrollProps from './Utils/defaultInfiniteScrollProps';
import getCellClassStyles from './Utils/getCellClassStyles';
import getGridClasses from './Utils/getGridClasses';
import getId from './Utils/getId';
import getOrderedColumns from './Utils/getOrderedColumns';
import getOrderedKeys from './Utils/getOrderedKeys';
import getUpdatedKeys from './Utils/getUpdatedKeys';
import isStickyPositionSupported from './Utils/isStickyPositionSupported';
import processColumns, { getSingleRatioWidth, mapColumns } from './Utils/processColumns';
import realScrollBarWidth from './Utils/scrollbarWidth';

/**
 * @typedef {Object} GridTableOuterBorderStyle
 * @property {'none' | 'shadow' | 'border'} [type='shadow'] - Border style type
 * @property {number} [radius=7] - Border radius
 * @property {boolean} [withColumnsCustomizer=false] - Enable columns customizer
 */

/**
 * @typedef {Object} GridTableSeparatorBorders
 * @property {boolean} [horizontal=true] - Show horizontal separators
 * @property {boolean} [vertical=false] - Show vertical separators
 */

/**
 * @typedef {Object} GridTableV2Props
 * @property {Array<Object>} rows - Table rows
 * @property {Array<Object>} columns - Table columns
 * @property {number} [totalRows] - Total rows for infinite scroll
 * @property {string} [identifier] - Unique grid identifier
 * @property {boolean} [fillAvailableHeight=false] - Fill available height
 * @property {number} [availableHeight] - Available height for table
 * @property {number} [height=500] - Table height
 * @property {boolean} [useWindowScroll=false] - Use window scroll
 * @property {boolean} [useWindowSticky=false] - Use window sticky header
 * @property {Object} [stickyHeaderPaddingStyles] - Sticky header padding styles
 * @property {HTMLElement} [scrollParent] - Custom scroll container
 * @property {(args: Object) => React.ReactNode} [rowRenderer] - Row renderer
 * @property {boolean} [slim=false] - Slim table style
 * @property {boolean} [resizable=true] - Enable column resizing
 * @property {boolean} [disableReordering=false] - Disable column reordering
 * @property {'none' | 'zebra'} [tableRowsType='none'] - Row style type
 * @property {GridTableOuterBorderStyle} [tableOuterBorderStyle] - Outer border style
 * @property {GridTableSeparatorBorders} [separatorBorders] - Separator borders
 * @property {Object} [infiniteScrollProps] - Infinite scroll props
 * @property {() => void} [fetchMoreRows] - Fetch more rows callback
 * @property {(row: Object) => void} [onRowClick] - Row click handler
 * @property {string} [rowClassName=''] - Row class name
 * @property {string} [gridClassName=''] - Grid class name
 * @property {boolean} [stickyHeader=true] - Sticky header
 * @property {number} [stickyHeaderTopOffset=0] - Sticky header top offset
 * @property {() => React.ReactNode} [noRowRenderer] - No rows renderer
 * @property {boolean} [stretchLastColumnToFillRemainingWidth=false] - Stretch last column
 * @property {Object} [toolbarOptions] - Toolbar slot options (used by HOCs as well)
 * @property {React.ReactNode | React.ReactNode[]} [toolbarOptions.rightNode] - Right-aligned toolbar node(s)
 */

/**
 * While using window or custom scroll container, take complete available width
 * We don't have to consider scroll bar width as scroll bar will be outside table
 * Also when using auto expanding table, return scroll bar width as 0
 *
 * ? when the height is defined, we have to conditionally remove scroll bar with from calculation
 * ? depending on whether table rows has scroll or not!
 * ? Only if table has vertical scroll, consider the scroll bar width
 */
const getActualScrollBarWidth = ({ useWindowScroll, scrollParent, height }) => {
    if (useWindowScroll || scrollParent) return 0;
    if (height === null) return 0;
    return realScrollBarWidth;
};

/**
 * GridTable V2 component
 * @type {React.ComponentClass<GridTableV2Props>}
 */
class GridTable extends Component {
    static stickySupported = isStickyPositionSupported;

    static getDerivedStateFromProps(nextProps, prevState) {
        /**
         * Recalculate/Update column config on change in config or available width
         *
         * Scenarios:
         *  - Column configuration changed
         *      Map old column width to new one and recalculate column scale from new column config
         *  - If available width changes(like window resize, sidebar collapse etc)
         *      Re-scale column width from previous customized column config,
         *      so that already resized columns are scaled to new sizes and no customization is lost
         */
        let stateToReturn = {};

        if (prevState.availableWidth !== nextProps.availableWidth) {
            const { isBorderedTable } = prevState;
            stateToReturn = {
                availableWidth: nextProps.availableWidth - (isBorderedTable ? 2 : 0), // Subtract border width
            };
        }

        return {
            ...stateToReturn,
            columns: processColumns({
                columns: mapColumns(prevState.columns, nextProps.columns),
                totalWidth: nextProps.availableWidth - prevState.scrollbarWidth,
                gridIdentifier: prevState.identifier,
                stretchLastColumnToFillRemainingWidth: nextProps.stretchLastColumnToFillRemainingWidth,
                singleRatioWidth: prevState.singleRatioWidth,
            }),
        };
    }

    stickyPositionSupported = isStickyPositionSupported;

    stickyHeaderRef = createRef();

    toolbarOptionsRef = createRef();

    constructor(props) {
        super(props);
        const {
            columns,
            availableWidth: aw,
            tableOuterBorderStyle: { type: tableOuterBorderType = 'shadow' } = {},
            rows,
            totalRows,
            identifier,
            useWindowScroll,
            scrollParent,
            height,
            stretchLastColumnToFillRemainingWidth,
            virtualizeRows,
            reorderKeys,
        } = props;

        const id = identifier || getId();
        const isBorderedTable = tableOuterBorderType === 'border';
        const availableWidth = aw - (isBorderedTable ? 2 : 0); // Subtract border width
        const scrollbarWidth = getActualScrollBarWidth({ useWindowScroll, scrollParent, height });
        const singleRatioWidth = getSingleRatioWidth(columns, availableWidth - scrollbarWidth);

        this.state = {
            /**
             * Props variables copy to compare with next props
             */
            availableWidth,

            // Used to calculate next available width
            isBorderedTable,

            // Unique ID for table
            identifier: id,

            // Keep single ratio width pre-calculated, and use every time
            singleRatioWidth,

            /**
             * Used state variables
             */
            // Columns with mapped/modified widths
            columns: processColumns({
                columns,
                totalWidth: availableWidth - scrollbarWidth,
                gridIdentifier: id,
                stretchLastColumnToFillRemainingWidth,
                singleRatioWidth,
            }),
            // Save initial status of infinite scroll and use it throughout life cycle
            // the `isInfinite` state value used for enable infinite scroll and virtualize rows
            isInfinite: rows.length < totalRows || virtualizeRows,
            // Store rows ref for infinite scroller scrollParent config
            localScrollContainerRef: null,
            // Scrollbar width
            scrollbarWidth,
            isResizeActive: false,
            resizeColumnIndex: -1,
            reorderKeys: reorderKeys.length ? [...reorderKeys] : [...columns.filter(c => !c.hidden).map(c => c.key)],
            toolbarOptionsHeight: 0, // Store measured toolbar height
        };
    }

    componentDidMount() {
        // Calculate toolbar height only on mount
        this.measureToolbarOptionsHeight();
    }

    componentDidUpdate(prevProps) {
        const { columns, reorderKeys: updatedOrderedKeys } = this.props;
        const { reorderKeys } = this.state;

        const { updatedReorderKeys, newColumnsKeys } = getUpdatedKeys({
            prevColumns: prevProps.columns,
            nextColumns: columns,
            reorderKeys,
        });

        /**
         * Update 'reorderKeys' when,
         * first case: table is used with 'withCustomizableOptions
         * second case: a new column got added to the columns or a column got removed from the columns
         */
        if (!isEqual(prevProps.reorderKeys, updatedOrderedKeys)) {
            this.onReorderKeysUpdate(updatedOrderedKeys);
        } else if (newColumnsKeys.length || !isEqual(reorderKeys, updatedReorderKeys)) {
            this.onReorderKeysUpdate(updatedReorderKeys.concat(newColumnsKeys));
        }
    }

    componentWillUnmount() {
        const { localScrollContainerRef } = this.state;
        if (localScrollContainerRef && this.stickyPositionSupported) {
            localScrollContainerRef.removeEventListener('scroll', this.onLocalContainerScroll);
        }
    }

    measureToolbarOptionsHeight = () => {
        if (this.toolbarOptionsRef.current) {
            const measuredHeight = this.toolbarOptionsRef.current.offsetHeight || 0;
            const { toolbarOptionsHeight } = this.state;

            if (toolbarOptionsHeight !== measuredHeight) {
                this.setState({ toolbarOptionsHeight: measuredHeight });
            }
        }
    };

    onReorderKeysUpdate = updatedOrderedKeys => {
        this.setState({ reorderKeys: updatedOrderedKeys });
    };

    handleDragEnd = event => {
        const { onDragEnd } = this.props;
        const { reorderKeys } = this.state;

        const updatedReorderKeys = getOrderedKeys(event, reorderKeys);

        this.onReorderKeysUpdate(updatedReorderKeys);
        onDragEnd({ reorderKeys: updatedReorderKeys, oldReorderKeys: reorderKeys });
    };

    handleColumnResize = (isResizeActive, columns, resizeColumnIndex) => {
        const { availableWidth, scrollbarWidth, identifier, reorderKeys, singleRatioWidth } = this.state;
        const { onColumnResize, stretchLastColumnToFillRemainingWidth } = this.props;

        this.setState({
            isResizeActive,
            columns: processColumns({
                columns,
                totalWidth: availableWidth - scrollbarWidth,
                gridIdentifier: identifier,
                stretchLastColumnToFillRemainingWidth,
                singleRatioWidth,
            }),
            resizeColumnIndex: isResizeActive ? resizeColumnIndex : -1,
        });

        if (!isResizeActive) {
            onColumnResize(
                reorderKeys.length
                    ? {
                          columns: getOrderedColumns(columns, reorderKeys),
                          resizeColumnIndex: reorderKeys.indexOf(columns[resizeColumnIndex].key),
                      }
                    : { columns, resizeColumnIndex },
            );
        }
    };

    onLocalContainerScroll = ({ target } = {}) => {
        if (this.stickyHeaderRef?.current) {
            // Synchronize horizontal scroll when using window sticky.
            this.stickyHeaderRef.current.scrollLeft = target.scrollLeft;
        }
    };

    getGridStyle = () => {
        const {
            availableHeight,
            fillAvailableHeight,
            height,
            useWindowScroll,
            scrollParent,
            tableOuterBorderStyle: { radius = 7, withColumnsCustomizer = false } = {},
        } = this.props;
        const { isInfinite, toolbarOptionsHeight } = this.state;
        const borderRadius = { borderRadius: radius ? `${radius}px` : 0 };
        const clearUpperBorderRadius = withColumnsCustomizer
            ? {
                  borderTopLeftRadius: 0,
                  borderTopRightRadius: 0,
              }
            : {};

        /**
         * If useWindowScroll is set to true or scrollParent is provided, don't add any style
         *
         * If fillAvailableHeight is set to true, use availableHeight
         *
         * If it has infinite rows or height is provided, use height
         *
         * If it contains finite rows and totalRows is equal to rows length & height is null,
         * let the table auto expand to total rows height(Acts as normal table without scroll)
         */
        if (useWindowScroll || scrollParent) {
            return { ...borderRadius, ...clearUpperBorderRadius };
        }
        if (fillAvailableHeight) {
            // Subtract the toolbar height from the available height for the grid
            const remainingHeightAfterToolbar = availableHeight - toolbarOptionsHeight;

            return {
                height: remainingHeightAfterToolbar,
                maxHeight: remainingHeightAfterToolbar,
                ...borderRadius,
                ...clearUpperBorderRadius,
            };
        }

        return {
            height: isInfinite || height !== null ? height : undefined,
            ...borderRadius,
            ...clearUpperBorderRadius,
        };
    };

    getInfiniteScrollProps = () => {
        const { rows, totalRows, infiniteScrollProps, fetchMoreRows, useWindowScroll, scrollParent } = this.props;
        const { isInfinite, localScrollContainerRef } = this.state;
        if (isInfinite) {
            return {
                ...defaultInfiniteScrollProps,
                ...infiniteScrollProps,
                scrollParent: { current: scrollParent || localScrollContainerRef },
                loadMore: fetchMoreRows,
                useWindow: useWindowScroll,
                hasMore: rows.length < totalRows,
            };
        }

        return {};
    };

    setRowsRef = r => {
        const { localScrollContainerRef } = this.state;
        if (!localScrollContainerRef && r instanceof Element) {
            const localContainerRef = r;
            this.setState({ localScrollContainerRef: localContainerRef });
            if (this.stickyPositionSupported) {
                localContainerRef.addEventListener('scroll', this.onLocalContainerScroll, {
                    passive: true,
                    capture: true,
                });
            }
        }
    };

    render() {
        const {
            columns,
            isInfinite,
            localScrollContainerRef,
            identifier,
            scrollbarWidth,
            isResizeActive,
            availableWidth,
            isBorderedTable,
            resizeColumnIndex,
            reorderKeys,
        } = this.state;
        // Display nothing if no column config is provided
        if (!columns.length) return null;

        const {
            rows,
            resizable,
            disableReordering,
            slim,
            separatorBorders,
            tableOuterBorderStyle,
            tableRowsType,
            rowRenderer,
            useWindowScroll,
            useWindowSticky,
            scrollParent,
            onRowClick,
            rowClassName,
            gridClassName,
            stickyHeader,
            stickyHeaderTopOffset,
            stickyHeaderPaddingStyles,
            legendMapping,
            noRowRenderer,
            totalRows,
            stretchLastColumnToFillRemainingWidth,
            headerHeight,
            rowDensity,
            footer: Footer,
            toolbarOptions,
            showCustomizableOptions,
            selectedAll,
        } = this.props;

        const { stickyPositionSupported } = this;
        const useStickyHeader = stickyPositionSupported && useWindowSticky;

        // Get total columns width
        const totalWidth = columns.reduce((prev, { width }) => prev + width, 0);

        const hasScrollParent = useWindowScroll || scrollParent;

        let gridRef = null;
        let rowsContainerRef = null;
        let stickyScrollSyncRef = null;
        if (useStickyHeader) {
            // Add scroll sync ref to element whose scroll will be tracked, if sticky position is supported and using window sticky.
            stickyScrollSyncRef = this.setRowsRef;
        } else if (stickyPositionSupported) {
            // Add scroll ref to grid if sticky position is supported and not using windowSticky
            gridRef = this.setRowsRef;
        } else {
            // Else, add ref to rows container, table won't have sticky feature
            rowsContainerRef = this.setRowsRef;
        }

        const gridStyles = this.getGridStyle();
        const gridClass = getGridClasses({
            separatorBorders,
            tableOuterBorderStyle,
            tableRowsType,
            identifier,
            gridClassName,
            stickyPositionSupported,
            hasScrollParent,
            legendMapping,
            useWindowSticky: useStickyHeader,
        });
        const gridWrapperClass = `comp--gridtable__wrapper-v2 comp--gridtable__wrapper-${identifier}`;
        const stickyShadowClass = stickyPositionSupported ? 'comp--gridtable__wrapper-sticky-shadow' : '';

        let RowsToRender = null;
        if (totalRows === 0) {
            RowsToRender = noRowRenderer();
        } else if ((!hasScrollParent && localScrollContainerRef) || hasScrollParent) {
            RowsToRender = (
                <Rows
                    columns={columns}
                    rows={rows}
                    isInfinite={isInfinite}
                    infiniteScrollProps={this.getInfiniteScrollProps()}
                    slim={slim}
                    rowDensity={rowDensity}
                    reorderKeys={reorderKeys}
                    rowRenderer={rowRenderer}
                    rowClassName={rowClassName}
                    onRowClick={onRowClick}
                    separatorBorders={separatorBorders}
                    selectedAll={selectedAll}
                />
            );
        }

        const ColumnsToRender = (
            <div
                className="comp--gridtable__columns"
                style={{
                    width: totalWidth,
                    // With useWindowSticky, sticky top is set on wrapper. Set top here when using only stickyHeader.
                    top: stickyPositionSupported && stickyHeader && !useWindowSticky ? stickyHeaderTopOffset : null,
                }}>
                <Columns
                    columns={columns}
                    resizable={resizable}
                    disableReordering={disableReordering}
                    onColumnResize={this.handleColumnResize}
                    slim={slim}
                    rowDensity={rowDensity}
                    reorderKeys={reorderKeys}
                    onDragEnd={this.handleDragEnd}
                    headerHeight={headerHeight}
                    stretchLastColumnToFillRemainingWidth={stretchLastColumnToFillRemainingWidth}
                />
            </div>
        );

        const TableToRender = (
            <div className={`${gridWrapperClass} ${stickyShadowClass}`} style={gridStyles}>
                <div className={gridClass} style={gridStyles} ref={gridRef}>
                    <style
                        type="text/css"
                        // eslint-disable-next-line react/no-danger
                        dangerouslySetInnerHTML={{
                            __html: `${getCellClassStyles({
                                columns,
                                rows,
                                identifier,
                                availableWidth,
                                totalWidth,
                                scrollbarWidth,
                                isBorderedTable,
                                isResizeActive,
                                resizeColumnIndex,
                            })}`,
                        }}
                    />
                    <div className={useStickyHeader ? 'comp--gridtable__sticky-wrap' : ''}>
                        {useStickyHeader ? (
                            <div
                                className="comp--gridtable__sticky-headers"
                                style={{ top: stickyHeaderTopOffset + (stickyHeaderPaddingStyles?.paddingTop || 0) }}>
                                <div
                                    className="comp--gridtable__sticky-scroller"
                                    style={{ borderRadius: stickyHeaderPaddingStyles ? '7px 7px 0px 0px' : '' }}
                                    ref={this.stickyHeaderRef}>
                                    {ColumnsToRender}
                                </div>
                            </div>
                        ) : (
                            ColumnsToRender
                        )}
                        <div
                            className={useStickyHeader ? 'comp--gridtable__sticky-tracks' : ''}
                            ref={stickyScrollSyncRef}>
                            <div
                                className={`comp--gridtable__rows ${
                                    isResizeActive ? 'comp--gridtable__rows-resizing' : ''
                                }`}
                                style={{ width: totalWidth }}
                                ref={rowsContainerRef}>
                                {RowsToRender}
                            </div>
                        </div>
                    </div>
                    {Footer ? (
                        <div className="comp--gridtable__footer">
                            <Footer {...this.props} />
                        </div>
                    ) : null}
                </div>
            </div>
        );

        // Dummy div to act as padding above table which remains sticky with header.
        // Direct padding can't be used due to transparency, making rows below it visible while scrolling.
        const withStickyPaddingDiv = (
            <div>
                <div
                    className="comp--gridtable__sticky-padding-wrap"
                    style={{
                        top: stickyHeaderTopOffset || 0,
                    }}>
                    <div style={stickyHeaderPaddingStyles} className="comp--gridtable__sticky-padding-headers" />
                </div>
                {TableToRender}
            </div>
        );

        const renderTable = useStickyHeader && stickyHeaderPaddingStyles ? withStickyPaddingDiv : TableToRender;
        const renderToolbarOptions = toolbarOptions ? (
            <div
                ref={this.toolbarOptionsRef}
                className={clsx(
                    `comp--gridtable__${identifier}-width-sync`,
                    'txn--padding',
                    'txn--display-flex-row txn--flex-align-center txn--flex-wrap-wrap',
                    'comp--gridtable__gap',
                    useWindowSticky && 'comp--gridtable__sticky-padding',
                )}>
                {/* customizable options */}
                {['withCheckbox', showCustomizableOptions ? 'withCustomizableOptions' : '']
                    .map(option => toolbarOptions[option])
                    .filter(Boolean)}

                {/* right node */}
                {toolbarOptions?.rightNode && <div className="txn--flex-1" />}
                {toolbarOptions?.rightNode}
            </div>
        ) : undefined;

        return toolbarOptions ? (
            <div
                className={clsx(
                    'comp--gridtable__columns-customizer',
                    'txn--width-fit-content',
                    !useWindowSticky && 'txn--background-color-white',
                )}
                {...(availableWidth ? { style: { maxWidth: availableWidth } } : {})}>
                {useWindowSticky ? (
                    <div
                        className={useWindowSticky ? 'comp--gridtable__sticky-padding-wrap' : ''}
                        style={{
                            top: useWindowSticky ? stickyHeaderTopOffset || 0 : '',
                        }}>
                        <div style={stickyHeaderPaddingStyles} className="comp--gridtable__sticky-padding-headers" />
                        <div
                            style={{
                                // Required to make color below rounded border as colors.concrete
                                background: stickyHeaderPaddingStyles.background || colors.concrete,
                            }}>
                            {renderToolbarOptions}
                        </div>
                    </div>
                ) : (
                    renderToolbarOptions
                )}
                {renderTable}
            </div>
        ) : (
            renderTable
        );
    }
}

const GirdTableDefaultPropTypes = {
    rows: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
    columns: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
    totalRows: PropTypes.number,
    // Pass unique grid identifier id(Completely optional, this should be unique in entire app)
    // If not provided, grid will generate its own
    identifier: PropTypes.string,
    fillAvailableHeight: PropTypes.bool,
    availableHeight: PropTypes.number,
    height: PropTypes.number,
    useWindowScroll: PropTypes.bool,
    // Note: When using windowSticky, any of ancestors of GridTable shouldn't have incompatible overflow css.
    useWindowSticky: PropTypes.bool,
    stickyHeaderPaddingStyles: PropTypes.shape({}),
    scrollParent: PropTypes.element,
    rowRenderer: PropTypes.func,
    slim: PropTypes.bool,
    resizable: PropTypes.bool,
    disableReordering: PropTypes.bool,
    tableRowsType: PropTypes.oneOf(['none', 'zebra']),
    tableOuterBorderStyle: PropTypes.shape({
        type: PropTypes.oneOf(['none', 'shadow', 'border']),
        radius: PropTypes.number,
        withColumnsCustomizer: PropTypes.bool,
    }),
    // Display horizontal/vertical row/column separator borders
    separatorBorders: PropTypes.shape({ horizontal: PropTypes.bool, vertical: PropTypes.bool }),
    infiniteScrollProps: PropTypes.shape({}),
    fetchMoreRows: PropTypes.func,
    onRowClick: PropTypes.func,
    rowClassName: PropTypes.string,
    gridClassName: PropTypes.string,
    // Should the header stick to the top of the scroll container while scrolling
    // Note: Currently not supported window/custom scroll containers
    // TODO: support window/custom scroll containers using `stickyHeaderTopOffset`
    stickyHeader: PropTypes.bool,
    // Stick header to some other position while using window/custom scroll container
    // Eg: when window/custom scroll container(assume there are other contents above table) is scrolling,
    //     stick columns below site header(i.e when column reaches the stickyHeaderTopOffset)
    // TODO: support window/custom scroll containers when `stickyHeader` is set to `true`
    stickyHeaderTopOffset: PropTypes.number,
    legendMapping: PropTypes.shape({}),
    noRowRenderer: PropTypes.func,
    // Enable stretching last column to fill available width, this will ignore ratio or given px width for
    // last column and will stretch to fill remaining width if sum of all column width is less than the available width
    stretchLastColumnToFillRemainingWidth: PropTypes.bool,

    /**
     * Un-used props, used in HOC
     */
    // Leave extra space at bottom when using fill available height
    fillAvailableHeightBottomPadding: PropTypes.number, // eslint-disable-line react/no-unused-prop-types
    onHeaderMenuItemSelect: PropTypes.func, // eslint-disable-line react/no-unused-prop-types
    headerHeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    rowDensity: PropTypes.oneOf(['compact', 'comfortable', 'relaxed']),
    reorderKeys: PropTypes.arrayOf(PropTypes.string),
    onDragEnd: PropTypes.func,
    virtualizeRows: PropTypes.bool,
    footer: PropTypes.func,
    onColumnResize: PropTypes.func,
    toolbarOptions: PropTypes.shape({}),
    showCustomizableOptions: PropTypes.bool,
    selectedAll: PropTypes.bool,
};

const GirdTableDefaultProps = {
    identifier: null,
    totalRows: undefined,
    availableHeight: 0,
    height: 500,
    fillAvailableHeight: false,
    useWindowScroll: false,
    useWindowSticky: false,
    stickyHeaderPaddingStyles: {},
    scrollParent: null,
    rowRenderer: null,
    slim: false,
    resizable: true,
    disableReordering: false,
    tableRowsType: 'none',
    tableOuterBorderStyle: { type: 'shadow', radius: 7, withColumnsCustomizer: false },
    separatorBorders: { horizontal: true, vertical: false },
    infiniteScrollProps: {},
    fetchMoreRows: () => {},
    onRowClick: undefined,
    rowClassName: '',
    gridClassName: '',
    stickyHeader: true,
    stickyHeaderTopOffset: 0,
    legendMapping: {},
    noRowRenderer: () => (
        <div className="txn--text-center txn--padding txn--text-italic txn--text-muted">No data available</div>
    ),
    stretchLastColumnToFillRemainingWidth: false,

    /**
     * Un-used props, used in HOC
     */
    fillAvailableHeightBottomPadding: 10,
    onHeaderMenuItemSelect: () => {},
    headerHeight: '',
    rowDensity: 'comfortable',
    reorderKeys: [],
    onDragEnd: () => {},
    virtualizeRows: false,
    footer: null,
    onColumnResize: () => {},
    toolbarOptions: undefined,
    showCustomizableOptions: true,
    selectedAll: undefined,
};

const GirdTablePropTypes = {
    ...GirdTableDefaultPropTypes,
    availableWidth: PropTypes.number.isRequired,
};

export const GirdTablePropValues = {
    ...GirdTableDefaultProps,
};

GridTable.propTypes /* remove-propTypes */ = GirdTablePropTypes;
GridTable.defaultProps = GirdTablePropValues;

// Used in storybook info addon
export const GridTableWithoutHOC = GridTable;

/**
 * Don't export `withHeaderMenuCheck` as HOC as it is dependent on
 * freeze column option of columnsCustomizer HOC
 *
 * This HOC should be applied after applying all other menu modifier HOC's like columnsCustomizer HOC
 */

/**
 * GridTable V2 with HOCs
 * @type {React.ComponentType<GridTableV2Props>}
 */
const GirdTableWithHeaderMenuCheck = withHeaderMenuCheck(withFillAvailableHeightCheck(withAvailableWidth(GridTable)));

export default GirdTableWithHeaderMenuCheck;
