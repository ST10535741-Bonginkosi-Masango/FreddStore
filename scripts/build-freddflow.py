#!/usr/bin/env python3
"""Build the FreddFlow v1.0 workbook from the committed CSV starter datasets.

Run from the repository root after:
    python -m pip install -r products/freddflow/v1.0/requirements.txt
Output: products/freddflow/v1.0/FreddFlow-Google-Sheets.xlsx
"""
from pathlib import Path
import csv
from datetime import datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.utils import get_column_letter
from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
PRODUCT = ROOT / "products" / "freddflow" / "v1.0"
MAX_DATA_ROW = 1_048_576
NAVY, TEAL, PALE, WHITE = "18324B", "1B7F79", "EAF2F5", "FFFFFF"


def read_csv(name):
    with (PRODUCT / name).open(encoding="utf-8-sig", newline="") as source:
        return list(csv.reader(source))


def add_table(wb, name, rows, widths, table_name):
    ws = wb.create_sheet(name)
    for row in rows:
        ws.append(row)
    ws.freeze_panes = "A2"
    ws.sheet_view.showGridLines = False
    for cell in ws[1]:
        cell.font = Font(bold=True, color=WHITE)
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.alignment = Alignment(wrap_text=True, vertical="center")
    ws.row_dimensions[1].height = 30
    for index, width in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(index)].width = width
    date_columns = {"Tasks": [6], "Projects": [5, 6], "Weekly Plan": [1], "Goals": [4]}.get(name, [])
    for row in ws.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(wrap_text=True, vertical="top")
            if cell.column in date_columns and cell.value:
                cell.value = datetime.strptime(cell.value, "%Y-%m-%d").date()
                cell.number_format = "yyyy-mm-dd"
    table = Table(displayName=table_name, ref=f"A1:{get_column_letter(len(rows[0]))}{len(rows)}")
    table.tableStyleInfo = TableStyleInfo(name="TableStyleMedium2", showRowStripes=True)
    ws.add_table(table)
    return ws


def add_dropdown(ws, column, values):
    rule = DataValidation(type="list", formula1='"' + ",".join(values) + '"', allow_blank=True)
    ws.add_data_validation(rule)
    rule.add(f"{column}2:{column}{MAX_DATA_ROW}")


def main():
    tasks, projects, goals = read_csv("Tasks.csv"), read_csv("Projects.csv"), read_csv("Goals.csv")
    wb = Workbook()
    start = wb.active
    start.title = "Start Here"
    start.sheet_view.showGridLines = False
    start["A1"] = "FREDFLOW | PERSONAL & PROJECT OS"
    start["A1"].font = Font(size=18, bold=True, color=WHITE)
    start["A1"].fill = PatternFill("solid", fgColor=NAVY)
    start.merge_cells("A1:F1")
    start_rows = [
        ("GET STARTED", "Save a fresh copy. Replace fictional sample records. Keep project, task and goal IDs unique."),
        ("WORKBOOK TABS", "Dashboard: counts. Tasks: actions. Projects: outcomes and milestones. Weekly Plan: weekly focus. Goals: measurable outcomes."),
        ("DAILY USE", "Filter Tasks to show anything not Done. Sort by due date and priority. Choose realistic next actions."),
        ("WEEKLY REVIEW", "Review overdue and blocked work, update milestones, set one weekly outcome and up to three priorities."),
        ("IMPORTANT", "Fictional sample data. No calendar sync, reminders, AI assistant or team permissions."),
        ("COMPATIBILITY", "Designed as XLSX and intended for Google Sheets import. Verify formulas and formatting in your own account."),
        ("VERSION", "FreddFlow v1.0.0 | 12 December 2026"),
    ]
    for row, (label, detail) in enumerate(start_rows, 4):
        start.cell(row, 1, label).font = Font(bold=True, color=TEAL)
        start.cell(row, 2, detail).alignment = Alignment(wrap_text=True, vertical="top")
        start.merge_cells(start_row=row, start_column=2, end_row=row, end_column=6)
        start.row_dimensions[row].height = 42
    for col, width in {"A": 22, "B": 26, "C": 20, "D": 20, "E": 20, "F": 20}.items():
        start.column_dimensions[col].width = width

    dash = wb.create_sheet("Dashboard", 1)
    dash.sheet_view.showGridLines = False
    dash["A1"] = "FREDFLOW DASHBOARD"
    dash["A1"].font = Font(size=18, bold=True, color=WHITE)
    dash["A1"].fill = PatternFill("solid", fgColor=NAVY)
    dash.merge_cells("A1:D1")
    task_ids = f"Tasks!B2:B{MAX_DATA_ROW}"
    task_status = f"Tasks!D2:D{MAX_DATA_ROW}"
    task_due = f"Tasks!F2:F{MAX_DATA_ROW}"
    project_status = f"Projects!D2:D{MAX_DATA_ROW}"
    goal_status = f"Goals!G2:G{MAX_DATA_ROW}"
    metrics = [
        ("Total tasks", f"=COUNTA({task_ids})"),
        ("Open tasks", f'=COUNTIFS({task_ids},"<>",{task_status},"<>Done")'),
        ("Overdue tasks", f'=COUNTIFS({task_due},"<"&TODAY(),{task_due},"<>",{task_status},"<>Done",{task_ids},"<>")'),
        ("Active projects", f'=COUNTIF({project_status},"Active")'),
        ("Goals at risk", f'=COUNTIF({goal_status},"At risk")'),
    ]
    for row, (label, formula) in enumerate(metrics, 3):
        dash.cell(row, 1, label).font = Font(bold=True, color=TEAL)
        dash.cell(row, 2, formula).font = Font(size=14, bold=True, color=NAVY)
        dash.cell(row, 2).fill = PatternFill("solid", fgColor=PALE)
    dash["A10"] = "TODAY'S RESET"
    dash["A10"].font = Font(bold=True, color=TEAL)
    dash["A11"] = "Pick one meaningful task. Check deadlines. Keep the plan realistic. Update status as work changes."
    dash.merge_cells("A11:D12")
    dash["A11"].alignment = Alignment(wrap_text=True, vertical="top")
    for col, width in {"A": 28, "B": 22, "C": 22, "D": 22}.items():
        dash.column_dimensions[col].width = width

    task_ws = add_table(wb, "Tasks", tasks, [12, 28, 14, 16, 14, 15, 13, 38, 16], "FreddFlowTasks")
    project_ws = add_table(wb, "Projects", projects, [12, 30, 42, 16, 15, 15, 36, 18], "FreddFlowProjects")
    weekly_rows = [["Week Of", "Weekly Outcome", "Priority 1", "Priority 2", "Priority 3", "Time-block Notes", "Review / Carry-over"],
                   ["2026-12-14", "Finish study topic map", "Complete homepage outline", "Select portfolio examples", "", "Protect one rest evening", "What should I repeat next week?"]]
    add_table(wb, "Weekly Plan", weekly_rows, [15, 32, 28, 28, 28, 36, 38], "FreddFlowWeekly")
    goal_ws = add_table(wb, "Goals", goals, [12, 34, 42, 16, 14, 34, 16], "FreddFlowGoals")

    add_dropdown(task_ws, "D", ["Not started", "In progress", "Blocked", "Done"])
    add_dropdown(task_ws, "E", ["Low", "Medium", "High"])
    add_dropdown(project_ws, "D", ["Planning", "Active", "On hold", "Complete"])
    add_dropdown(goal_ws, "G", ["On track", "At risk", "Paused", "Complete"])
    task_ws.conditional_formatting.add(f"D2:D{MAX_DATA_ROW}", FormulaRule(formula=['D2="Done"'], fill=PatternFill("solid", fgColor="DDF2E1")))
    task_ws.conditional_formatting.add(f"E2:E{MAX_DATA_ROW}", FormulaRule(formula=['E2="High"'], fill=PatternFill("solid", fgColor="FCE2E2")))
    for ws in wb.worksheets:
        ws.sheet_properties.pageSetUpPr.fitToPage = True
        ws.page_setup.fitToWidth = 1
        ws.page_setup.fitToHeight = 0
        ws.sheet_properties.tabColor = TEAL

    output = PRODUCT / "FreddFlow-Google-Sheets.xlsx"
    wb.save(output)
    check = load_workbook(output, data_only=False)
    assert check.sheetnames == ["Start Here", "Dashboard", "Tasks", "Projects", "Weekly Plan", "Goals"]
    assert check["Dashboard"]["B3"].value == f"=COUNTA(Tasks!B2:B{MAX_DATA_ROW})"
    assert check["Dashboard"]["B4"].value == f'=COUNTIFS(Tasks!B2:B{MAX_DATA_ROW},"<>",Tasks!D2:D{MAX_DATA_ROW},"<>Done")'
    assert check["Dashboard"]["B5"].value.startswith("=COUNTIFS(")
    assert check["Tasks"].tables["FreddFlowTasks"].ref == "A1:I11"
    assert len(check["Tasks"].data_validations.dataValidation) == 2
    assert check["Tasks"].data_validations.dataValidation[0].sqref == f"D2:D{MAX_DATA_ROW}"
    assert len(check["Projects"].data_validations.dataValidation) == 1
    assert len(check["Goals"].data_validations.dataValidation) == 1
    print(f"FreddFlow workbook created and validated: {output}")


if __name__ == "__main__":
    main()
