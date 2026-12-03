/**
=========================================================
* Material Dashboard 3 PRO React - v2.3.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-pro-react
* Copyright 2024 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

import { useMemo, useEffect, useState } from "react";

// prop-types is a library for typechecking of props
import PropTypes from "prop-types";

// react-table components
import { useTable, usePagination, useGlobalFilter, useAsyncDebounce, useSortBy } from "react-table";

// @mui material components
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Icon from "@mui/material/Icon";
import DownloadIcon from '@mui/icons-material/Download';
import Autocomplete from "@mui/material/Autocomplete";

// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDPagination from "components/MDPagination";
import MDButton from "components/MDButton";
// Material Dashboard 3 PRO React examples
import DataTableHeadCell from "examples/Tables/DataTable/DataTableHeadCell";
import DataTableBodyCell from "examples/Tables/DataTable/DataTableBodyCell";

// import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CSVLink } from 'react-csv';

import XLSX from 'xlsx-js-style';

function DataTable({
  entriesPerPage,
  canSearch,
  showTotalEntries,
  table,
  pagination,
  isSorted,
  noEndBorder,
  filename,
}) {

  //added by sunita for filtering in fields 
  const [filterField, setFilterField] = useState('');
  const [filterValue, setFilterValue] = useState('');


  const filteredData = useMemo(() => {
    if (filterField && filterValue) {
      return table.rows.filter((row) => {
        return row[filterField].toString().toLowerCase().includes(filterValue.toLowerCase());
      });
    }
    return table.rows;
  }, [table.rows, filterField, filterValue]);


  const defaultValue = entriesPerPage.defaultValue ? entriesPerPage.defaultValue : 10;
  const entries = entriesPerPage.entries
    ? entriesPerPage.entries.map((el) => el.toString())
    : ["5", "10", "15", "20", "25"];
  const columns = useMemo(() => table.columns, [table]);
  const data = useMemo(() => table.rows, [table]);




  const tableInstance = useTable(
    // { columns, data, initialState: { pageIndex: 0 } },
    {
      columns,
      data: filteredData,
      initialState: { pageIndex: 0 }
    },
    useGlobalFilter,
    useSortBy,
    usePagination
  );

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    rows,
    page,
    pageOptions,
    canPreviousPage,
    canNextPage,
    gotoPage,
    nextPage,
    previousPage,
    setPageSize,
    setGlobalFilter,
    state: { pageIndex, pageSize, globalFilter },
  } = tableInstance;


  const [exportType, setExportType] = useState('');
  const headers = table.columns.map((column) => column.Header);
  const datadnld = table.rows.map((row) => Object.values(row));

  const sanitizeValue = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val).replace(/[\r\n]+/g, ' ').trim();
    return /[",]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const cleanHeader = (header) => {
  if (typeof header === 'string') return header.replace(/\s+/g, ' ').trim();

  if (typeof header === 'object' && header?.props?.children) {
    const extract = (node) => {
      if (typeof node === 'string') return node;
      if (typeof node === 'object' && node?.props?.children)
        return Array.isArray(node.props.children)
          ? node.props.children.map(extract).join(' ')
          : extract(node.props.children);
      return '';
    };
    return extract(header).replace(/\s+/g, ' ').trim();
  }

  return String(header).replace(/\s+/g, ' ').trim();
};

  const exportHeaders = headers.map((header) => {
    if (typeof header === 'string') return header;
    if (typeof header === 'object' && header?.props?.children) {
      return Array.isArray(header.props.children)
        ? header.props.children.map(child => (typeof child === 'string' ? child : child?.props?.children || '')).join(' ')
        : header.props.children;
    }
    return String(header);
  });

  const handleExport = () => {
    switch (exportType) {
      case 'xls':
        // Convert headers to plain strings
        const exportHeaders = headers.map((header) => {
          if (typeof header === 'string') return header;

          if (typeof header === 'object' && header?.props?.children) {
            if (Array.isArray(header.props.children)) {
              return header.props.children.map(child =>
                typeof child === 'string'
                  ? child
                  : typeof child === 'object' && child?.props?.children
                    ? child.props.children
                    : ''
              ).join(' ').trim();
            } else {
              return header.props.children;
            }
          }

          return String(header);
        });

        exportHeaders.pop();

        const worksheet = XLSX.utils.json_to_sheet(table.rows.map((row) => {
          const obj = {};
          exportHeaders.forEach((header, index) => {
            obj[header] = Object.values(row)[index];
          });
          return obj;
        }), {
          header: exportHeaders,
        });

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

        const headerStyle = {
          font: { bold: true, color: { rgb: '000000' } },
          fill: { fgColor: { rgb: 'ADD8E6' } }, // Light blue
          alignment: { horizontal: 'center' },
        };

        exportHeaders.forEach((header, index) => {
          const cellAddress = XLSX.utils.encode_cell({ c: index, r: 0 });
          if (!worksheet[cellAddress]) worksheet[cellAddress] = {};
          worksheet[cellAddress].s = headerStyle;
          worksheet[cellAddress].v = header;
        });

        worksheet['!cols'] = exportHeaders.map((header, index) => {
          if (index === 0) {
            return { wch: 25 }; // Set width of first column to 25
          } else {
            return { wch: Math.max(header.length, 10) };
          }
        });

        XLSX.writeFile(workbook, filename + '.xlsx');
        break;
      case 'pdf':
        const doc = new jsPDF('l', 'mm', 'a4');

        // Convert JSX headers to plain strings
        const pdfHeaders = headers.map((header) => {
          if (typeof header === 'string') return header;
          if (typeof header === 'object' && header?.props?.children) {
            if (Array.isArray(header.props.children)) {
              return header.props.children.map(child =>
                typeof child === 'string'
                  ? child
                  : typeof child === 'object' && child?.props?.children
                    ? child.props.children
                    : ''
              ).join(' ').trim();
            } else {
              return header.props.children;
            }
          }
          return String(header);
        });

        pdfHeaders.pop(); // Remove "Action" column

        const trimmedData = datadnld.map(row => row.slice(0, pdfHeaders.length)); // Remove last col value

        autoTable(doc, {
          head: [pdfHeaders],
          body: trimmedData,
        });

        doc.save(filename + '.pdf');

        // const doc = new jsPDF('l', 'mm', 'a4');
        // autoTable(doc, {
        //   head: [headers],
        //   body: datadnld,
        // });

        // doc.save(filename + '.pdf');
        break;
      case 'csv':
        if (!table?.rows?.length || !table?.columns?.length) {
          console.warn("Table data is empty or not ready.");
          return;
        }

        // Clean headers and remove last "Action" column
        const csvHeaders = table.columns
          .slice(0, -1)
          .map(col => cleanHeader(col.Header));

        // Extract and sanitize values (assume plain data rows)
        const csvData = table.rows.map((row) => {
          const values = Object.values(row).slice(0, csvHeaders.length);
          return values.map(sanitizeValue);
        });

        // Construct CSV content
        const csvContent = [
          csvHeaders.join(','),
          ...csvData.map(row => row.join(','))
        ].join('\n');

        // Trigger download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename + '.csv';
        link.click();
        URL.revokeObjectURL(url);
        break;
      case 'print':
        window.print();
        break;
      default:
        break;
    }
  };


  // Set the default value for the entries per page when component mounts
  useEffect(() => setPageSize(defaultValue || 10), [defaultValue]);

  // Set the entries per page value based on the select value
  const setEntriesPerPage = (value) => setPageSize(value);

  // Render the paginations
  const renderPagination = pageOptions.map((option) => (
    <MDPagination
      item
      key={option}
      onClick={() => gotoPage(Number(option))}
      active={pageIndex === option}
    >
      {option + 1}
    </MDPagination>
  ));

  // Handler for the input to set the pagination index
  const handleInputPagination = ({ target: { value } }) =>
    value > pageOptions.length || value < 0 ? gotoPage(0) : gotoPage(Number(value));

  // Customized page options starting from 1
  const customizedPageOptions = pageOptions.map((option) => option + 1);

  // Setting value for the pagination input
  const handleInputPaginationValue = ({ target: value }) => gotoPage(Number(value.value - 1));

  // Search input value state
  const [search, setSearch] = useState(globalFilter);

  // Search input state handle
  const onSearchChange = useAsyncDebounce((value) => {
    setGlobalFilter(value || undefined);
  }, 100);

  // A function that sets the sorted value for the table
  const setSortedValue = (column) => {
    let sortedValue;

    if (isSorted && column.isSorted) {
      sortedValue = column.isSortedDesc ? "desc" : "asce";
    } else if (isSorted) {
      sortedValue = "none";
    } else {
      sortedValue = false;
    }

    return sortedValue;
  };

  // Setting the entries starting point
  const entriesStart = pageIndex === 0 ? pageIndex + 1 : pageIndex * pageSize + 1;

  // Setting the entries ending point
  let entriesEnd;

  if (pageIndex === 0) {
    entriesEnd = pageSize;
  } else if (pageIndex === pageOptions.length - 1) {
    entriesEnd = rows.length;
  } else {
    entriesEnd = pageSize * (pageIndex + 1);
  }







  return (
    <TableContainer
      // sx={{boxShadow: "none", width: "100%", tableLayout: "auto" }}
      sx={{
        boxShadow: "none",
        // overflowX: "auto",
        "& table": {
          borderCollapse: "collapse",
          width: "100%",
        },
        "& th, & td": {
          whiteSpace: "nowrap",
          padding: "10px 13px",
        },
      }}>
      {entriesPerPage || canSearch ? (
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>

          {entriesPerPage && (
            <MDBox display="flex" alignItems="center">
              <Autocomplete
                disableClearable
                value={pageSize.toString()}
                options={entries}
                onChange={(event, newValue) => {
                  setEntriesPerPage(parseInt(newValue, 10));
                }}
                size="small"
                sx={{ width: "5rem" }}
                renderInput={(params) => <MDInput {...params} />}
              />
              <MDTypography variant="caption" color="secondary">
                &nbsp;&nbsp;entries per page
              </MDTypography>
            </MDBox>
          )}
          {canSearch && (
            <MDBox width="12rem" ml="auto">
              <MDInput
                placeholder="Search..."
                value={search}
                size="small"
                fullWidth
                onChange={({ currentTarget }) => {
                  setSearch(search);
                  onSearchChange(currentTarget.value);
                }}
              />
            </MDBox>
          )}
          {canSearch && (
            <MDBox width="12rem" display="flex" alignItems="center" ml="auto" mr="auto">
              <select
                value={filterField}
                onChange={(e) => setFilterField(e.target.value)}
                style={{ height: "40px", padding: "10px", borderRadius: "5px", border: "1px solid #ccc", marginRight: "10px" }}
              >
                <option value="">Select Field</option>
                {columns.map((column) => (
                  <option key={column.accessor} value={column.accessor}>
                    {column.Header}
                  </option>
                ))}
              </select>
              {/* <MDBox width="300px"> */}
              <input placeholder="Enter value"
                style={{ height: "40px", padding: "10px", borderRadius: "5px", border: "1px solid #ccc", marginRight: "10px" }}
                value={filterValue} type="text" onChange={(e) => setFilterValue(e.target.value)}></input>
              {/* <MDInput
                placeholder="Enter value"
                value={filterValue}
                size="small"
                fullWidth
                // sx={{ flexGrow: 1, marginLeft: "10px" }}
                // sx={{ width: "300px !important" }}
                 sx={{ flexBasis: "300px" }}
                onChange={(e) => setFilterValue(e.target.value)}
              /> */}
              {/* </MDBox> */}
            </MDBox>
          )}
          &nbsp;&nbsp;&nbsp;
          <MDBox display="flex" alignItems="center" ml="auto" >
            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value)}
              style={{ height: '40px', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', marginRight: '10px', marginleft: '10px' }}
            >
              <option value="">Type</option>
              <option value="xls">XLS</option>
              <option value="pdf">PDF</option>
              <option value="csv">CSV</option>
              <option value="print">Print</option>
            </select>
            <MDButton onClick={handleExport} variant="contained" color="info">
              {/* <Icon sx={{ fontWeight: "bold" }}>Download</Icon> */}
              <DownloadIcon></DownloadIcon>
            </MDButton>
          </MDBox>
        </MDBox>
      ) : null}
      <Table {...getTableProps()}>
        <MDBox component="thead">
          {headerGroups.map((headerGroup, key) => (
            <TableRow key={key} {...headerGroup.getHeaderGroupProps()}>
              {headerGroup.headers.map((column, idx) => (
                <DataTableHeadCell
                  key={idx}
                  {...column.getHeaderProps(isSorted && column.getSortByToggleProps())}
                  // width={column.width ? column.width : "auto"}
                  sx={{ minWidth: column.minWidth || "auto" }}
                  align={column.align ? column.align : "left"}
                  sorted={setSortedValue(column)}
                >
                  {column.render("Header")}
                </DataTableHeadCell>
              ))}
            </TableRow>
          ))}
        </MDBox>
        <TableBody {...getTableBodyProps()}>


          {page.map((row, key) => {
            prepareRow(row);
            if (row.original.noData) {
              return (
                <TableRow key={key}>
                  <td colSpan={columns.length} style={{ textAlign: "center" }}>
                    <MDTypography variant="button" color="secondary" fontWeight="bold">
                      No Records
                    </MDTypography>
                  </td>
                </TableRow>
              );
            }
            return (
              <TableRow key={key} {...row.getRowProps()}>
                {row.cells.map((cell, idx) => (
                  <DataTableBodyCell
                    key={idx}
                    noBorder={noEndBorder && rows.length - 1 === key}
                    align={cell.column.align ? cell.column.align : "left"}
                    sx={{ minWidth: cell.column.minWidth || "auto" }}
                    {...cell.getCellProps()}
                  >
                    {cell.render("Cell")}
                  </DataTableBodyCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <MDBox
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        p={!showTotalEntries && pageOptions.length === 1 ? 0 : 3}
      >
        {showTotalEntries && (
          <MDBox mb={{ xs: 3, sm: 0 }}>
            <MDTypography variant="button" color="secondary" fontWeight="regular">
              Showing {entriesStart} to {entriesEnd} of {rows.length} entries
            </MDTypography>
          </MDBox>
        )}
        {pageOptions.length > 1 && (
          <MDPagination
            variant={pagination.variant ? pagination.variant : "gradient"}
            color={pagination.color ? pagination.color : "info"}
          >
            {canPreviousPage && (
              <MDPagination item onClick={() => previousPage()}>
                <Icon sx={{ fontWeight: "bold" }}>chevron_left</Icon>
              </MDPagination>
            )}
            {renderPagination.length > 6 ? (
              <MDBox width="5rem" mx={1}>
                <MDInput
                  inputProps={{ type: "number", min: 1, max: customizedPageOptions.length }}
                  value={customizedPageOptions[pageIndex]}
                  onChange={(handleInputPagination, handleInputPaginationValue)}
                />
              </MDBox>
            ) : (
              renderPagination
            )}
            {canNextPage && (
              <MDPagination item onClick={() => nextPage()}>
                <Icon sx={{ fontWeight: "bold" }}>chevron_right</Icon>
              </MDPagination>
            )}
          </MDPagination>
        )}
      </MDBox>
    </TableContainer>
  );
}

// Setting default values for the props of DataTable
DataTable.defaultProps = {
  entriesPerPage: { defaultValue: 10, entries: [5, 10, 15, 20, 25] },
  canSearch: false,
  showTotalEntries: true,
  pagination: { variant: "gradient", color: "info" },
  isSorted: true,
  noEndBorder: false,
};

// Typechecking props for the DataTable
DataTable.propTypes = {
  entriesPerPage: PropTypes.oneOfType([
    PropTypes.shape({
      defaultValue: PropTypes.number,
      entries: PropTypes.arrayOf(PropTypes.number),
    }),
    PropTypes.bool,
  ]),
  canSearch: PropTypes.bool,
  showTotalEntries: PropTypes.bool,
  table: PropTypes.objectOf(PropTypes.array).isRequired,
  pagination: PropTypes.shape({
    variant: PropTypes.oneOf(["contained", "gradient"]),
    color: PropTypes.oneOf([
      "primary",
      "secondary",
      "info",
      "success",
      "warning",
      "error",
      "dark",
      "light",
    ]),
  }),
  isSorted: PropTypes.bool,
  noEndBorder: PropTypes.bool,
};

export default DataTable;
