/**
 * ============================================================================
 * Central Bank of India - Payment Aggregator Portal
 * Excel Export Utilities using SheetJS (xlsx) and FileSaver
 * Generates structured, professional Excel workbooks (.xlsx) with auto-column sizing.
 * ============================================================================
 */

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

/**
 * Exact binary OOXML MIME type (no `;charset=UTF-8` suffix, which can trigger
 * strict browser/proxy/DLP extension warnings on bank domain PCs).
 */
export const XLSX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const EXCEL_MAX_CELL_LENGTH = 32767;
// XML 1.0 illegal control characters (except tab \x09, LF \x0A, CR \x0D)
// eslint-disable-next-line no-control-regex
const ILLEGAL_XML_CHARS_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

/**
 * Sanitize a file name for Windows/bank domain PCs and enforce `.xlsx` extension.
 */
export const sanitizeExcelFileName = (fileName, fallback = 'CBI_Report') => {
  const raw = String(fileName || fallback).trim() || fallback;
  const withoutExt = raw.replace(/\.(xlsx|xls|csv)$/i, '');
  const safeBase = withoutExt
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[._]+|[._]+$/g, '')
    .slice(0, 120);
  return `${safeBase || fallback}.xlsx`;
};

/**
 * Sanitize worksheet tab name according to strict OOXML rules (max 31 chars).
 */
const sanitizeSheetName = (name, fallback = 'Sheet1') => {
  const safe = String(name || fallback)
    .replace(/[\\/?*[\]:]/g, ' ')
    .replace(/^'+|'+$/g, '')
    .trim()
    .slice(0, 31);
  return safe || fallback;
};

/**
 * Sanitize individual cell values so Excel never raises XML repair/corruption warnings.
 */
const sanitizeCellValue = (val) => {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : 0;
  }
  if (typeof val === 'boolean') return val;
  const cleaned = String(val).replace(ILLEGAL_XML_CHARS_REGEX, '');
  return cleaned.length > EXCEL_MAX_CELL_LENGTH
    ? cleaned.slice(0, EXCEL_MAX_CELL_LENGTH)
    : cleaned;
};

/**
 * Write a SheetJS workbook as a genuine compressed OOXML `.xlsx` archive.
 */
const saveWorkbookAsXlsx = (workbook, fileName) => {
  const safeName = sanitizeExcelFileName(fileName);
  const excelBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array',
    compression: true,
  });
  const dataBlob = new Blob([excelBuffer], { type: XLSX_MIME_TYPE });
  saveAs(dataBlob, safeName);
  return safeName;
};

/**
 * Format date string to Indian standard DD/MM/YYYY HH:mm
 */
const formatDateTime = (isoString) => {
  if (!isoString) return '-';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '-';
  }
};

/**
 * Auto-adjust column widths based on cell content lengths
 */
const fitToColumn = (dataRows, headerKeys) => {
  const colWidths = {};
  headerKeys.forEach((key) => {
    colWidths[key] = key.length;
  });

  dataRows.forEach((row) => {
    headerKeys.forEach((key) => {
      const val = row[key];
      const len = val !== null && val !== undefined ? String(val).length : 0;
      if (len > (colWidths[key] || 0)) {
        colWidths[key] = len;
      }
    });
  });

  return headerKeys.map((key) => ({
    wch: Math.min(Math.max((colWidths[key] || 10) + 4, 12), 60),
  }));
};

/**
 * Export Customer Applications to Excel (.xlsx)
 */
export const exportApplicationsToExcel = (
  applications = [],
  fileName = `CBI_Customer_Applications_Report_${new Date().toISOString().slice(0, 10)}.xlsx`
) => {
  if (!applications || applications.length === 0) {
    throw new Error('No application records available to export.');
  }

  const exportRows = applications.map((app, index) => {
    const statusStr = String(app.status || 'Pending Review').toUpperCase();
    const annualVol =
      app.totalAnnualTransaction ||
      app.aggregateDepositAmt ||
      (app.avgTransactionYearly || 0) * (app.avgTransactionSize || 0) ||
      0;

    return {
      'Sr No.': index + 1,
      'Date & Time': sanitizeCellValue(formatDateTime(app.createdAt)),
      'Application ID': sanitizeCellValue(app.applicationId || '-'),
      'Customer / Merchant Name': sanitizeCellValue(app.customerName || '-'),
      'Account Number': sanitizeCellValue(app.accountNo || '-'),
      'Category': sanitizeCellValue(app.category || '-'),
      'Business Category': sanitizeCellValue(app.businessCategory || app.merchantCategory || '-'),
      'Entity Type': sanitizeCellValue(app.entityType || app.businessType || '-'),
      'Branch Name': sanitizeCellValue(
        app.branchName ? `${app.branchName} (${app.branchId || '-'})` : (app.branchId ? `Branch ${app.branchId}` : '-')
      ),
      'Region': sanitizeCellValue(app.regionName || (app.regionId ? `Region ${app.regionId}` : '-')),
      'Zone': sanitizeCellValue(app.zoneName || (app.zoneId ? `Zone ${app.zoneId}` : '-')),
      'Workflow Status': sanitizeCellValue(statusStr),
      'Finalized Aggregator': sanitizeCellValue(app.finalizedAggregatorName || 'Pending Finalization'),
      'Avg Ticket Size (Rs)': app.avgTransactionSize !== null && app.avgTransactionSize !== undefined ? sanitizeCellValue(Number(app.avgTransactionSize)) : 0,
      'Expected Annual Txns': app.avgTransactionYearly !== null && app.avgTransactionYearly !== undefined ? sanitizeCellValue(Number(app.avgTransactionYearly)) : 0,
      'Expected Annual Volume (Rs)': sanitizeCellValue(Number(annualVol)),
      'Rejection Reason': sanitizeCellValue(app.reasonOfRejection || '-'),
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const headerKeys = Object.keys(exportRows[0] || {});
  worksheet['!cols'] = fitToColumn(exportRows, headerKeys);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName('Applications Report'));

  saveWorkbookAsXlsx(workbook, fileName);
  return true;
};

/**
 * Export Payment Aggregators Directory to Excel (.xlsx)
 */
export const exportAggregatorsToExcel = (
  aggregators = [],
  fileName = `CBI_Payment_Aggregators_${new Date().toISOString().slice(0, 10)}.xlsx`
) => {
  if (!aggregators || aggregators.length === 0) {
    throw new Error('No aggregator records available to export.');
  }

  const exportRows = aggregators.map((item, index) => ({
    'Sr No.': index + 1,
    'Aggregator Name': sanitizeCellValue(item.aggregatorName || '-'),
    'Contact Person': sanitizeCellValue(item.contactPersonName || '-'),
    'Email Address': sanitizeCellValue(item.email || '-'),
    'Mobile Number': sanitizeCellValue(item.mobileNo || '-'),
    'Location': sanitizeCellValue(item.location || '-'),
    'Active Services': sanitizeCellValue(item.services ? item.services.replace(/\|/g, ', ') : '-'),
    'Account Status': sanitizeCellValue((item.status || 'Active').toUpperCase()),
    'Onboarded Date': sanitizeCellValue(formatDateTime(item.createdAt)),
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const headerKeys = Object.keys(exportRows[0] || {});
  worksheet['!cols'] = fitToColumn(exportRows, headerKeys);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName('Aggregators'));

  saveWorkbookAsXlsx(workbook, fileName);
  return true;
};

/**
 * Export Help Desk Tickets to Excel (.xlsx)
 */
export const exportHelpDeskToExcel = (
  tickets = [],
  fileName = `CBI_HelpDesk_Tickets_${new Date().toISOString().slice(0, 10)}.xlsx`
) => {
  if (!tickets || tickets.length === 0) {
    throw new Error('No ticket records available to export.');
  }

  const exportRows = tickets.map((item, index) => ({
    'Sr No.': index + 1,
    'Ticket ID': sanitizeCellValue(item.ticketId || item.id || '-'),
    'Created Date': sanitizeCellValue(formatDateTime(item.createdAt)),
    'Subject / Issue': sanitizeCellValue(item.ticketName || item.subject || '-'),
    'Customer / Merchant': sanitizeCellValue(item.customerName || '-'),
    'Account Number': sanitizeCellValue(item.accountNo || '-'),
    'Branch Details': sanitizeCellValue(item.branchName || '-'),
    'Region': sanitizeCellValue(item.regionName || '-'),
    'Zone': sanitizeCellValue(item.zoneName || '-'),
    'Priority': sanitizeCellValue((item.priority || 'Medium').toUpperCase()),
    'Status': sanitizeCellValue((item.status || 'Open').toUpperCase()),
    'Assigned To': sanitizeCellValue(item.assignedTo || item.targetOffice || 'Unassigned'),
    'Raised By Name': sanitizeCellValue(item.raisedByName || item.raisedBy?.name || '-'),
    'Raised By Username': sanitizeCellValue(item.raisedByUsername || item.raisedBy?.username || item.raisedById || '-'),
    'Raised By Emp/PF ID': sanitizeCellValue(item.raisedById || item.raisedBy?.pfId || '-'),
    'Raised By Role': sanitizeCellValue(item.raisedByRole || item.raisedBy?.role || '-'),
    'Raised By Designation': sanitizeCellValue(item.raisedByDesignation || item.raisedBy?.designation || '-'),
    'Raised By Department': sanitizeCellValue(item.raisedByDepartment || item.raisedBy?.department || '-'),
    'Raised By Office': sanitizeCellValue(item.raisedByOffice || item.raisedBy?.office || '-'),
    'Raised By Email': sanitizeCellValue(item.raisedByEmail || item.raisedBy?.email || '-'),
    'Last Reply By': sanitizeCellValue(item.lastReplyByName || item.lastMessageBy?.name || '-'),
    'Last Reply Username': sanitizeCellValue(item.lastReplyByUsername || item.lastMessageBy?.username || item.lastReplyById || '-'),
    'Last Reply Role': sanitizeCellValue(item.lastReplyByRole || item.lastMessageBy?.role || '-'),
    'Description': sanitizeCellValue(item.description || item.message || '-'),
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const headerKeys = Object.keys(exportRows[0] || {});
  worksheet['!cols'] = fitToColumn(exportRows, headerKeys);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName('Help Desk Tickets'));

  saveWorkbookAsXlsx(workbook, fileName);
  return true;
};

/**
 * Export Cost Benefit Analysis (CBA) to a genuine OOXML Excel workbook (.xlsx).
 * Splits aggregators into chunks of 3 per worksheet tab for clean printing/review
 * while avoiding HTML-as-.xls extension mismatch warnings on bank domain PCs.
 */
export const exportCostBenefitAnalysisToExcel = ({
  activeAggs = [],
  sortedActiveAggs = [],
  baseRows = [],
  baseTotals = {},
  totalCountPercent = 0,
  totalValuePercent = 0,
  allProjections = {},
  aggregatorTotals = {},
  customerDetails = {},
  isAccepted = false,
  isAggFinalized = () => false,
  formatNumber = (n) => Number(n || 0).toFixed(2),
  percentageUnit = '%',
  exportDateStr = new Date().toLocaleString('en-IN'),
  fileName,
}) => {
  const CHUNK_SIZE = 3;
  const aggChunks = [];
  if (activeAggs.length === 0) {
    aggChunks.push([]);
  } else {
    for (let i = 0; i < activeAggs.length; i += CHUNK_SIZE) {
      aggChunks.push(activeAggs.slice(i, i + CHUNK_SIZE));
    }
  }

  const formatPercent = (val) => {
    if (val === null || val === undefined || val === '') return '';
    const str = String(val).trim();
    return str.endsWith('%') ? str : `${str}%`;
  };

  const workbook = XLSX.utils.book_new();

  aggChunks.forEach((chunk, chunkIdx) => {
    const totalCols = 7 + chunk.length * 3;
    const startAggNum = chunkIdx * CHUNK_SIZE + 1;
    const endAggNum = startAggNum + chunk.length - 1;
    const chunkLabel =
      aggChunks.length > 1
        ? ` (Aggregators ${startAggNum} to ${endAggNum} of ${activeAggs.length})`
        : '';

    const aoa = [];
    const merges = [];

    // Row 0: Title Banner
    aoa.push([
      sanitizeCellValue(
        `CENTRAL BANK OF INDIA - COST BENEFIT ANALYSIS FOR PAYMENT AGGREGATION${chunkLabel}`
      ),
      ...Array(totalCols - 1).fill(''),
    ]);
    merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } });

    // Row 1: Meta row
    aoa.push([
      sanitizeCellValue(
        `Application ID: #${customerDetails?.applicationId || 'N/A'} | Customer: ${
          customerDetails?.customerName || 'N/A'
        } | Category: ${customerDetails?.category || 'N/A'} | Export Date: ${exportDateStr}`
      ),
      ...Array(totalCols - 1).fill(''),
    ]);
    merges.push({ s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } });

    // Row 2: Spacer row
    aoa.push(Array(totalCols).fill(''));

    // Row 3: Top Group Header row
    const topHeaderRow = [
      'Cost Benefit Analysis for Payment Aggregation (Online)',
      ...Array(6).fill(''),
    ];
    merges.push({ s: { r: 3, c: 0 }, e: { r: 3, c: 6 } });

    chunk.forEach((agg, aggIdx) => {
      const startCol = 7 + aggIdx * 3;
      const isFinal = isAggFinalized(agg);
      const rankIndex =
        sortedActiveAggs.findIndex((a) => a.aggregatorId === agg.aggregatorId) + 1;
      const rankLabel =
        rankIndex > 0 ? `L${rankIndex}${rankIndex === 1 ? ' - Lowest' : ''}` : '';
      const statusText = isFinal
        ? 'Selected (Finalized)'
        : isAccepted
        ? 'Rejected'
        : rankLabel
        ? `(${rankLabel})`
        : '';

      topHeaderRow.push(
        sanitizeCellValue(`${agg.aggregatorName || 'Aggregator'}${statusText ? ` - ${statusText}` : ''}`),
        '',
        ''
      );
      merges.push({ s: { r: 3, c: startCol }, e: { r: 3, c: startCol + 2 } });
    });
    aoa.push(topHeaderRow);

    // Row 4: Sub-headers
    const subHeaderRow = [
      '% Share Transaction Count',
      '% Share Transaction Value',
      'Type of Transaction',
      'Estimated No of Transactions',
      'Aggregate amount (Rs)',
      'Charges proposed',
      'Gross Amount Received from Charges (Rs)',
    ];
    chunk.forEach(() => {
      subHeaderRow.push('Rate', 'Vendor Share (Rs)', 'Expected Revenue (Rs)');
    });
    aoa.push(subHeaderRow);

    // Data rows
    baseRows.forEach((row) => {
      const isSubBank = row.isIB;
      const countVal = isSubBank ? '' : formatPercent(row.transactionCount);
      const valueVal = isSubBank ? '' : formatPercent(row.transactionValue);
      const typeVal =
        isSubBank && row.transactionTypePercent
          ? `   ${row.transactionType} (${row.transactionTypePercent})`
          : row.transactionType;
      const estTxns = Math.round(row.estimatedTransactions) || 0;
      const aggAmt = row.aggregateAmount ? Number(row.aggregateAmount) : 0;
      const chargesProp = row.allow
        ? row.unit === percentageUnit
          ? `${row.chargesProposed}%`
          : formatNumber(row.chargesProposed)
        : '';
      const grossAmt = row.allow ? Number(row.grossAmount || 0) : '';

      const dataRow = [
        sanitizeCellValue(countVal),
        sanitizeCellValue(valueVal),
        sanitizeCellValue(typeVal),
        estTxns,
        Number.isFinite(aggAmt) ? Number(aggAmt.toFixed(2)) : 0,
        sanitizeCellValue(chargesProp),
        grossAmt === '' ? '' : Number.isFinite(grossAmt) ? Number(grossAmt.toFixed(2)) : 0,
      ];

      chunk.forEach((agg) => {
        const aggProjList = allProjections[agg.aggregatorId] || [];
        const aggRow =
          aggProjList.find((r) => r.transactionType === row.transactionType) || {};

        const rateStr = row.allow
          ? aggRow.rate !== undefined &&
            aggRow.rate !== null &&
            aggRow.rate !== ''
            ? aggRow.unit === percentageUnit
              ? `${aggRow.rate}%`
              : formatNumber(aggRow.rate)
            : '0'
          : '';
        const vShareNum = row.allow
          ? aggRow.vendorShare !== undefined && aggRow.vendorShare !== null
            ? Number(Number(aggRow.vendorShare).toFixed(2))
            : 0
          : '';
        const expRevNum = row.allow
          ? aggRow.expectedRevenue !== undefined && aggRow.expectedRevenue !== null
            ? Number(Number(aggRow.expectedRevenue).toFixed(2))
            : 0
          : '';

        dataRow.push(
          sanitizeCellValue(rateStr),
          vShareNum === '' || Number.isFinite(vShareNum) ? vShareNum : 0,
          expRevNum === '' || Number.isFinite(expRevNum) ? expRevNum : 0
        );
      });

      aoa.push(dataRow);
    });

    // Totals row
    const totalRow = [
      `${Math.round(totalCountPercent)}%`,
      `${Math.round(totalValuePercent)}%`,
      'TOTAL',
      Math.round(baseTotals.totalEstimatedTransactions || 0),
      Number((Number(baseTotals.totalAggregateAmount) || 0).toFixed(2)),
      '-',
      Number((Number(baseTotals.totalGrossAmount) || 0).toFixed(2)),
    ];

    chunk.forEach((agg) => {
      const totals = aggregatorTotals[agg.aggregatorId] || {};
      totalRow.push(
        '',
        Number((Number(totals.totalVendorShare) || 0).toFixed(2)),
        Number((Number(totals.totalExpectedRevenue) || 0).toFixed(2))
      );
    });
    aoa.push(totalRow);

    const worksheet = XLSX.utils.aoa_to_sheet(aoa);
    worksheet['!merges'] = merges;

    // Auto-calculate column widths safely across header and data rows (skipping merged title/meta rows)
    const colWidths = Array(totalCols).fill(14);
    for (let r = 3; r < aoa.length; r += 1) {
      const row = aoa[r];
      for (let c = 0; c < totalCols; c += 1) {
        if (r === 3) continue; // skip merged group header row
        const len = row[c] !== null && row[c] !== undefined ? String(row[c]).length : 0;
        if (len + 4 > colWidths[c]) {
          colWidths[c] = Math.min(len + 4, 48);
        }
      }
    }
    worksheet['!cols'] = colWidths.map((wch) => ({ wch }));
    worksheet['!rows'] = [
      { hpt: 28 },
      { hpt: 20 },
      { hpt: 10 },
      { hpt: 26 },
      { hpt: 30 },
    ];

    const sheetName = sanitizeSheetName(
      aggChunks.length > 1 ? `CBA Part ${chunkIdx + 1}` : 'CBA Analysis'
    );
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  });

  const targetFileName =
    fileName ||
    `Cost_Benefit_Analysis_${customerDetails?.customerName || 'Customer'}_App${
      customerDetails?.applicationId || ''
    }.xlsx`;

  return saveWorkbookAsXlsx(workbook, targetFileName);
};

