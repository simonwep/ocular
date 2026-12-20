---
title: Importing Data
description: Export the Income and Expenses tabs of the Google Sheets annual budget template as CSV files, import them into Ocular, and check the results.
---

# Importing Data

Ocular can import the monthly budget rows from the Google Sheets **annual budget** template.
The importer expects the template layout, not arbitrary spreadsheets, bank CSVs, or a link to a Google account.
It reads group and row names and the first twelve monthly values, not formulas, totals, averages, or formatting.

## Prepare the two CSV files

1. Make a copy of your spreadsheet so the original stays intact. If you've rearranged the template, put the rows back into its original **Income** and **Expenses** layout before exporting.
2. Select the **Income** tab. In Google Sheets choose **File → Download → Comma-separated values (.csv)** to download that tab.
3. Repeat for **Expenses**. You need one CSV per tab, not a workbook or a CSV of the summary tab.

## Import into the correct year

1. In Ocular, select the destination year. The import **replaces both income and expense groups in that year**, so choose an unused year or export your existing budget first.
2. Open **Tools → Import from json file**. Choose **Google-Sheets annual budget file**.
3. Select the matching files for **Income.csv** and **Expenses.csv**, then click **Import google data**.
4. Open **Income** and **Expenses** to verify group names and amounts.
   Compare several months and the annual totals with your source sheet before making further changes.

<ProductScreenshot name="ocular-annual-budget-planner" alt="Expense grid showing groups and monthly amounts in Ocular" caption="After importing, check the monthly values and totals in the grid. The screenshot uses demo data." />

## Troubleshoot unexpected results

- **Groups or months are missing:** Check that you exported the correct two tabs and kept the template's group headings and monthly column order.
- **Values are off by a factor of 100 or have the wrong sign:** The importer strips non-digit characters. Check decimal and negative values carefully. For rows with fractions or negatives, correct the values manually in Ocular after importing.
- **Amounts appear under the wrong month:** Check **First month of the year** in Ocular's settings and compare the month labels with the CSV. The importer uses column position.

## Export your Ocular data

In **Tools**, choose **Export as json file** to download your Ocular budget data.
You can import the file later using **A previously exported file**.
Keep it private, it contains _all_ your financial figures!
For restoring accounts and an entire server, follow the [backup and restore guide](./backup-and-restore.md) instead.

[Back to Quickstart](./quickstart.md) · [Plan and review your annual budget](../showcase/annual-budget-planner.md)
