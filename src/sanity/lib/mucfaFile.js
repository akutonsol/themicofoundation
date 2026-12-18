// Browser-only: reading a Mucfa spreadsheet and downloading the template.
// Used by the Studio import and by the Mucfa upload page (/mucfa).

import Papa from 'papaparse'
import { readSheet } from 'read-excel-file/browser'
import { TEMPLATE_CSV } from './mucfaImport'

export const ACCEPT = '.csv,.xlsx'

export function downloadTemplate() {
  const blob = new Blob([TEMPLATE_CSV], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'mucfa-donations-template.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export async function readRows(file) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.xlsx')) return readSheet(file)
  if (name.endsWith('.csv')) {
    const text = await file.text()
    const res = Papa.parse(text.replace(/^﻿/, ''), { skipEmptyLines: 'greedy' })
    return res.data
  }
  throw new Error('Please choose an .xlsx (Excel) or .csv file. Older .xls files: open them in Excel and use Save As → Excel Workbook (.xlsx).')
}
