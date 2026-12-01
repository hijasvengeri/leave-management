




// 'use client';



// import { useState } from 'react';
// import dayjs from 'dayjs';
// import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
// import customParseFormat from 'dayjs/plugin/customParseFormat';
// import * as XLSX from 'xlsx';
// import { RcFile } from 'antd/es/upload';
// import { message, Upload, Button, Table, Card, Tag, Tabs } from 'antd';
// import { UploadOutlined } from '@ant-design/icons';
// import { supabase } from '@/lib/supabase';
// import { calculateSalary } from '@/lib/salary-calculator';

// dayjs.extend(isSameOrAfter);
// dayjs.extend(customParseFormat);

// interface EmployeeAttendanceSummary {
//   employee_code: string;
//   total_worked_hours: number;
//   overtime_hours: number;
//   shortage_hours: number;
// }





// function parseTimeToDecimalHours(timeVal: any): number {
//   if (timeVal === null || timeVal === undefined || timeVal === '') {
//     return 0;
//   }

//   // ---------------------------------------------------------
//   // 1. Excel numeric time
//   // Example:
//   // 0.333333 = 08:00
//   // 0.375000 = 09:00
//   // ---------------------------------------------------------
//   if (typeof timeVal === 'number') {
//     if (!Number.isFinite(timeVal)) {
//       return 0;
//     }

//     // Excel stores time as fraction of a day.
//     // If it is less than 1, convert to hours.
//     if (timeVal >= 0 && timeVal < 1) {
//       return timeVal * 24;
//     }

//     // If already supplied as decimal hours
//     // e.g. 8.5 = 08:30
//     return timeVal;
//   }

//   // ---------------------------------------------------------
//   // Convert everything else to string
//   // ---------------------------------------------------------
//   const value = String(timeVal).trim();

//   if (!value) {
//     return 0;
//   }

//   // ---------------------------------------------------------
//   // 2. JavaScript Date string / Excel Date representation
//   //
//   // Example:
//   // Sat Dec 30 1899 08:59:00 GMT+0521 (...)
//   //
//   // We ONLY extract HH:MM:SS.
//   // We do NOT use new Date() because the timezone of
//   // Excel's 1899 date can cause unexpected results.
//   // ---------------------------------------------------------
//   const dateTimeMatch = value.match(
//     /\b(\d{1,2}):(\d{2})(?::(\d{2}))?\b/
//   );

//   if (
//     dateTimeMatch &&
//     (
//       value.includes('1899') ||
//       value.includes('1900') ||
//       value.includes('GMT') ||
//       value.includes('Standard Time')
//     )
//   ) {
//     const hours = Number(dateTimeMatch[1]);
//     const minutes = Number(dateTimeMatch[2]);
//     const seconds = Number(dateTimeMatch[3] || 0);

//     if (
//       hours >= 0 &&
//       hours <= 23 &&
//       minutes >= 0 &&
//       minutes <= 59 &&
//       seconds >= 0 &&
//       seconds <= 59
//     ) {
//       return hours + minutes / 60 + seconds / 3600;
//     }

//     return 0;
//   }

//   // ---------------------------------------------------------
//   // 3. ISO date/time
//   //
//   // Example:
//   // 1899-12-30T08:59:00
//   // ---------------------------------------------------------
//   if (value.includes('T')) {
//     const isoMatch = value.match(
//       /T(\d{1,2}):(\d{2})(?::(\d{2}))?/
//     );

//     if (isoMatch) {
//       const hours = Number(isoMatch[1]);
//       const minutes = Number(isoMatch[2]);
//       const seconds = Number(isoMatch[3] || 0);

//       if (
//         hours <= 23 &&
//         minutes <= 59 &&
//         seconds <= 59
//       ) {
//         return hours + minutes / 60 + seconds / 3600;
//       }
//     }

//     return 0;
//   }

//   // ---------------------------------------------------------
//   // 4. Normal HH:MM or HH:MM:SS
//   //
//   // Examples:
//   // 08:00
//   // 08:59
//   // 8:05
//   // 08:59:30
//   // ---------------------------------------------------------
//   const timeMatch = value.match(
//     /^(\d{1,3}):(\d{2})(?::(\d{2}))?$/
//   );

//   if (timeMatch) {
//     const hours = Number(timeMatch[1]);
//     const minutes = Number(timeMatch[2]);
//     const seconds = Number(timeMatch[3] || 0);

//     if (
//       minutes >= 0 &&
//       minutes <= 59 &&
//       seconds >= 0 &&
//       seconds <= 59
//     ) {
//       return hours + minutes / 60 + seconds / 3600;
//     }

//     return 0;
//   }

//   // ---------------------------------------------------------
//   // 5. Numeric text
//   //
//   // Example:
//   // "0.333333"
//   // "8.5"
//   // ---------------------------------------------------------
//   const numericValue = Number(value);

//   if (Number.isFinite(numericValue)) {
//     if (numericValue >= 0 && numericValue < 1) {
//       return numericValue * 24;
//     }

//     return numericValue;
//   }

//   // Unknown format
//   return 0;
// }




// const getDailyWageRate = (
//     emp: any,
//     targetDate: string
// ): number => {
//     const target = targetDate.substring(0, 10);

//     const activeStructure = (emp.salary_structures || [])
//         .filter((structure: any) => {
//             const effectiveFrom = String(
//                 structure.effective_from || ""
//             ).substring(0, 10);

//             const effectiveTo = structure.effective_to
//                 ? String(structure.effective_to).substring(0, 10)
//                 : null;

//             return (
//                 effectiveFrom &&
//                 effectiveFrom <= target &&
//                 (!effectiveTo || effectiveTo >= target)
//             );
//         })
//         .sort((a: any, b: any) =>
//             String(b.effective_from).localeCompare(
//                 String(a.effective_from)
//             )
//         )[0];

//     // Priority 1: Active salary structure
//     const structureRate = Number(
//         activeStructure?.daily_wage_rate
//     ) || 0;

//     if (structureRate > 0) {
//         return structureRate;
//     }

//     // Priority 2: Employees table fallback
//     return Number(emp.daily_wage_rate) || 0;
// };




// const cleanEmpCode = (code: any): string => {
//   if (!code) return '';
//   return String(code).trim().replace(/^0+/, '');
// };

// export default function HRSalaryCalculatorPage() {
//   const [loading, setLoading] = useState<boolean>(false);
//   const [regularStaffSummaries, setRegularStaffSummaries] = useState<any[]>([]);
//   const [dailyWageStaffSummaries, setDailyWageStaffSummaries] = useState<any[]>([]);
//   const [fileUploaded, setFileUploaded] = useState<boolean>(false);
//   const [detectedPeriod, setDetectedPeriod] = useState<{ month: number; year: number } | null>(null);
//   const [saving, setSaving] = useState<boolean>(false);




// const handleSavePayroll = async () => {
//   if (!detectedPeriod || (regularStaffSummaries.length === 0 && dailyWageStaffSummaries.length === 0)) {
//     message.warning('No payroll data available to save.');
//     return;
//   }

//   setSaving(true);

//   try {
//     const totalDaysInMonth = dayjs(`${detectedPeriod.year}-${detectedPeriod.month}-01`).daysInMonth();

//     // 1. Prepare Regular Staff Records
//     const regularRecords = regularStaffSummaries.map((emp) => {
//       const grossSalary = (emp.baseSalary || 0) + (emp.totalAllowance || 0) + (emp.overtimePay || 0);

//       return {
//         employee_id: emp.key,
//         employee_name: emp.full_name, // Added employee name
//         pay_period_year: detectedPeriod.year,
//         pay_period_month: detectedPeriod.month,
//         present_days: Math.max(0, totalDaysInMonth - (emp.lopDays || 0)),
//         total_days_in_month: totalDaysInMonth,
//         salary_type: 'regular',
//         applied_rate: emp.baseSalary || 0,
//         per_day_rate: Number(((emp.baseSalary || 0) / totalDaysInMonth).toFixed(2)),
//         gross_salary: grossSalary,
//         retained_amount: emp.retainedAmount || 0,
//         net_payable: emp.netPayable || 0,
//         status: 'DRAFT',
//       };
//     });

//     // 2. Prepare Daily Wage Staff Records
//     const dailyRecords = dailyWageStaffSummaries.map((emp) => {
//       const grossSalary = emp.netPayable || 0;

//       return {
//         employee_id: emp.key,
//         employee_name: emp.full_name, // Added employee name
//         pay_period_year: detectedPeriod.year,
//         pay_period_month: detectedPeriod.month,
//         present_days: Number(((emp.total_worked_hours || 0) / 8).toFixed(2)),
//         total_days_in_month: totalDaysInMonth,
//         salary_type: 'daily_wage',
//         applied_rate: emp.daily_wage_rate || 0,
//         per_day_rate: (emp.daily_wage_rate || 0) * 8,
//         gross_salary: grossSalary,
//         retained_amount: 0,
//         net_payable: emp.netPayable || 0,
//         status: 'DRAFT',
//       };
//     });

//     const payload = [...regularRecords, ...dailyRecords];

//     // 3. Upsert into Supabase
//     const { error } = await supabase
//       .schema('leave_management')
//       .from('payrolls')
//       .upsert(payload, {
//         onConflict: 'employee_id,pay_period_year,pay_period_month',
//       });

//     if (error) throw new Error(error.message);

//     message.success(
//       `Payroll saved successfully for ${dayjs()
//         .month(detectedPeriod.month - 1)
//         .format('MMMM')} ${detectedPeriod.year}!`
//     );
//   } catch (err: any) {
//     console.error('Error saving payroll:', err);
//     message.error(`Failed to save payroll: ${err.message}`);
//   } finally {
//     setSaving(false);
//   }
// };




//   const handleFileUpload = (file: RcFile): boolean => {
//     setLoading(true);
//     setRegularStaffSummaries([]);
//     setDailyWageStaffSummaries([]);
//     setFileUploaded(false);

//     const reader = new FileReader();
//     reader.onload = async (e) => {
//       try {
//         const data = e.target?.result;
//         const workbook = XLSX.read(data, { type: 'array', cellDates: true });
//         const sheetName = workbook.SheetNames[0];
//         const worksheet = workbook.Sheets[sheetName];
//         const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

//         // 1. Detect Month & Year across all file formats
//         let detectedMonth: number | null = null;
//         let detectedYear: number | null = null;

//         for (const row of rawRows) {
//           if (!row || row.length === 0) continue;
//           const rowCells = row.map((cell: any) =>
//             cell !== undefined && cell !== null ? String(cell).trim() : ''
//           );
//           const rowText = rowCells.join(' ');

//           const rangeMatch = rowText.match(/([A-Za-z]{3}|\d{1,2})[\s\/-]\d{1,2}[\s\/-]\d{2,4}\s+To\s+([A-Za-z]{3}|\d{1,2})[\s\/-]\d{1,2}[\s\/-]\d{2,4}/i);
//           if (rangeMatch) {
//             const parts = rangeMatch[0].split(/\s+To\s+/i);
//             const pDate = dayjs(parts[0].trim(), ['DD-MMM-YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY', 'DD/MM/YYYY']);
//             if (pDate.isValid()) {
//               detectedMonth = pDate.month() + 1;
//               detectedYear = pDate.year();
//               break;
//             }
//           }

//           for (const cell of rowCells) {
//             if (!cell || ['Att. Date', 'Date', 'InTime', 'OutTime'].includes(cell)) continue;
//             if (/^\d{2}-[A-Za-z]{3}-\d{4}$/.test(cell) || /^\d{4}-\d{2}-\d{2}$/.test(cell) || /^\d{2}\/\d{2}\/\d{4}$/.test(cell)) {
//               const pDate = dayjs(cell, ['DD-MMM-YYYY', 'YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY']);
//               if (pDate.isValid()) {
//                 detectedMonth = pDate.month() + 1;
//                 detectedYear = pDate.year();
//                 break;
//               }
//             }
//           }
//           if (detectedMonth && detectedYear) break;
//         }

//         const autoMonth = detectedMonth || dayjs().month() + 1;
//         const autoYear = detectedYear || dayjs().year();
//         setDetectedPeriod({ month: autoMonth, year: autoYear });

//         const targetDateStr = `${autoYear}-${String(autoMonth).padStart(2, '0')}-01`;
//         const payrollStartMonthDate = dayjs(targetDateStr);

//         // 2. Fetch staff employees
//        // 1. Fetch employees
// // 1. Fetch staff employees
// const { data: dbEmployees, error: dbError } = await supabase
//   .schema('leave_management')
//   .from('employees')
//   .select(`
//     id,
//     employee_code,
//     full_name,
//     joining_date,
//     probation_end_date,
//     role,
//     normal_salary,
//     probation_salary,
//     retention_amount,
//     is_daily_wage_joining_month,
//     daily_wage_until,
//     is_permanently_daily,
//     daily_wage_rate,
//     salary_structures (
//         stage_name,
//         base_salary,
//         daily_wage_rate,
//         effective_from,
//         effective_to,
//         hra_amount,
//         mobile_recharge_amount,
//         health_insurance_amount,
//         allowance_effective_from
//     )
//   `)
//   .eq('role', 'staff');

// if (dbError) throw new Error(`Could not fetch employee configurations: ${dbError.message}`);

// // 2. Fetch employee allowances directly
// const { data: dbAllowances, error: allowanceError } = await supabase
//   .schema('leave_management')
//   .from('employee_allowances')
//   .select('*'); // Select all fields to avoid column mismatch issues

// if (allowanceError) {
//   console.warn('Could not fetch allowances:', allowanceError.message);
// }

// // 3. Populate Allowances Map with flexible status checking
// const allowancesMap = new Map<string, number>();

// (dbAllowances || []).forEach((a: any) => {
//   // Support boolean true, string 'true', or missing/null is_active
//   const isActive =
//     a.is_active === undefined ||
//     a.is_active === null ||
//     a.is_active === true ||
//     String(a.is_active).toLowerCase() === 'true';

//   const amount = Number(a.amount || a.allowance_amount || 0);

//   if (isActive && amount > 0) {
//     const empId = a.employee_id || a.emp_id;
//     if (empId) {
//       const currentTotal = allowancesMap.get(empId) || 0;
//       allowancesMap.set(empId, currentTotal + amount);
//     }
//   }
// });



// function getActiveAllowanceTotal(salaryStructures: any[], targetDateStr: string): number {
//   if (!salaryStructures || salaryStructures.length === 0) return 0;

//   const targetDate = dayjs(targetDateStr);

//   // Find the active salary structure for the payroll period
//   const activeStructure = salaryStructures.find((struct) => {
//     const effectiveFrom = struct.effective_from ? dayjs(struct.effective_from) : null;
//     const effectiveTo = struct.effective_to ? dayjs(struct.effective_to) : null;

//     const isAfterStart = !effectiveFrom || effectiveFrom.isBefore(targetDate, 'day') || effectiveFrom.isSame(targetDate, 'day');
//     const isBeforeEnd = !effectiveTo || effectiveTo.isAfter(targetDate, 'day') || effectiveTo.isSame(targetDate, 'day');

//     return isAfterStart && isBeforeEnd;
//   }) || salaryStructures[0]; // Fallback to first record if single record exists

//   if (!activeStructure) return 0;

//   // Verify allowance_effective_from date
//   const allowanceEffectiveFrom = activeStructure.allowance_effective_from 
//     ? dayjs(activeStructure.allowance_effective_from) 
//     : (activeStructure.effective_from ? dayjs(activeStructure.effective_from) : null);

//   const isAllowanceActive = !allowanceEffectiveFrom || allowanceEffectiveFrom.isBefore(targetDate, 'day') || allowanceEffectiveFrom.isSame(targetDate, 'day');

//   if (!isAllowanceActive) return 0;

//   // Sum up all allowance columns from the salary_structures table
//   const hra = Number(activeStructure.hra_amount || 0);
//   const mobile = Number(activeStructure.mobile_recharge_amount || 0);
//   const health = Number(activeStructure.health_insurance_amount || 0);

//   return hra + mobile + health;
// }





//         // 3. Fetch LOP records for auto-detected month & year
//         const { data: lopRecords, error: lopError } = await supabase
//           .schema('leave_management')
//           .from('leaves')
//           .select('employee_id, half, allocated_type, allocation_source_type, allocation_source_year, allocation_source_month');

//         if (lopError) {
//           console.warn('Could not fetch LOP records:', lopError.message);
//         }

//         // const lopDaysMap = new Map<string, number>();

//         // (lopRecords || []).forEach((rec: any) => {
//         //   const allocatedType = String(rec.allocated_type || '').toUpperCase();
//         //   const sourceYear = rec.allocation_source_year;
//         //   const sourceMonth = rec.allocation_source_month;

//         //   const isLop = allocatedType.startsWith('LOP') || rec.allocation_source_type?.toUpperCase() === 'LOP';
//         //   const matchesYear = sourceYear ? sourceYear === autoYear : allocatedType.includes(`_${autoYear}_`);
//         //   const matchesMonth = sourceMonth ? sourceMonth === autoMonth : allocatedType.endsWith(`_${autoMonth}`);

//         //   if (isLop && matchesYear && matchesMonth && rec.employee_id) {
//         //     let dayWeight = 1.0;
//         //     const halfStr = String(rec.half || '').toUpperCase();
//         //     if (allocatedType.includes('_1H_') || allocatedType.includes('_2H_') || halfStr === '1H' || halfStr === '2H') {
//         //       dayWeight = 0.5;
//         //     }
//         //     const currentTotal = lopDaysMap.get(rec.employee_id) || 0;
//         //     lopDaysMap.set(rec.employee_id, currentTotal + dayWeight);
//         //   }
//         // });








// const NIMA_ID = "7c1d433b-f664-4285-b3e5-3713b3ac3286";

// const nimaLopRecords = (lopRecords || []).filter(
//     (rec: any) => rec.employee_id === NIMA_ID
// );

// console.table(
//     nimaLopRecords.map((rec: any) => ({
//         employee_id: rec.employee_id,
//         allocated_type: rec.allocated_type,
//         source_type: rec.allocation_source_type,
//         source_year: rec.allocation_source_year,
//         source_month: rec.allocation_source_month,
//         half: rec.half,
//         leave_date: rec.leave_date,
//     }))
// );

// const nimaLopTotal = nimaLopRecords.reduce((total: number, rec: any) => {
//     const allocatedType = String(rec.allocated_type || "").toUpperCase();
//     const sourceYear = Number(rec.allocation_source_year);
//     const sourceMonth = Number(rec.allocation_source_month);

//     const isLop =
//         allocatedType.startsWith("LOP") ||
//         String(rec.allocation_source_type || "").toUpperCase() === "LOP";

//     const matchesYear = sourceYear
//         ? sourceYear === Number(autoYear)
//         : allocatedType.includes(`_${autoYear}_`);

//     const matchesMonth = sourceMonth
//         ? sourceMonth === Number(autoMonth)
//         : allocatedType.endsWith(`_${autoMonth}`);

//     const halfStr = String(rec.half || "").toUpperCase();

//     const dayWeight =
//         halfStr === "1H" || halfStr === "2H" ? 0.5 : 1;

//     const shouldCount =
//         isLop &&
//         matchesYear &&
//         matchesMonth &&
//         !!rec.employee_id;

//     return total + (shouldCount ? dayWeight : 0);
// }, 0);

// console.log("NIMA LOP TOTAL FOR SELECTED MONTH:", nimaLopTotal);



// // ============================================================
// // 4. Multi-Format Biometric Parser
// // ============================================================

// let currentEmpCode = '';

// let dateColIdx = -1;
// let totDurColIdx = -1;
// let workDurColIdx = -1;
// let statusColIdx = -1;

// // Ensure the map starts completely fresh
// const attendanceMap = new Map<string, EmployeeAttendanceSummary>();

// // ------------------------------------------------------------
// // DEBUG EMPLOYEE
// // Change this to another employee code when required.
// // Set to '' to disable debug logs completely.
// // ------------------------------------------------------------
// const DEBUG_EMPLOYEE = 'EXR1011';


// // ============================================================
// // PROCESS EVERY EXCEL ROW
// // ============================================================

// for (const row of rawRows) {

//   if (!row || row.length === 0) continue;

//   // ----------------------------------------------------------
//   // Convert all cells to clean strings
//   // ----------------------------------------------------------
//   const rowCells = row.map((cell: any) =>
//     cell !== undefined && cell !== null
//       ? String(cell).trim()
//       : ''
//   );


//   // ==========================================================
//   // 1. EMPLOYEE CODE HEADER
//   // ==========================================================

//   const empCodeIdx = rowCells.findIndex((c: string) =>
//     [
//       'Emp Code:',
//       'Employee Code:',
//       'Emp Code',
//       'Employee Code'
//     ].includes(c)
//   );

//   if (empCodeIdx !== -1) {

//     let extractedCode = '';

//     for (
//       let k = empCodeIdx + 1;
//       k < rowCells.length;
//       k++
//     ) {

//       if (
//         rowCells[k] &&
//         !rowCells[k].startsWith('Employee Name') &&
//         !rowCells[k].startsWith('Name')
//       ) {
//         extractedCode = rowCells[k];
//         break;
//       }
//     }

//     if (extractedCode) {

//       currentEmpCode = cleanEmpCode(extractedCode);

//       // ------------------------------------------------------
//       // Start a fresh summary for this employee
//       // ------------------------------------------------------
//       if (!attendanceMap.has(currentEmpCode)) {

//         attendanceMap.set(currentEmpCode, {
//           employee_code: currentEmpCode,
//           total_worked_hours: 0,
//           overtime_hours: 0,
//           shortage_hours: 0,
//         });
//       }
//     }

//     continue;
//   }


//   // ==========================================================
//   // 2. ATTENDANCE TABLE HEADER
//   // ==========================================================

//   const hasDateHeader = rowCells.some((c: string) =>
//     [
//       'Att. Date',
//       'Date'
//     ].includes(c)
//   );

//   const hasDurationHeader = rowCells.some((c: string) =>
//     [
//       'Tot. Dur.',
//       'Total Duration',
//       'Work Dur.'
//     ].includes(c)
//   );


//   if (hasDateHeader || hasDurationHeader) {

//     dateColIdx = rowCells.findIndex((c: string) =>
//       [
//         'Att. Date',
//         'Date'
//       ].includes(c)
//     );

//     totDurColIdx = rowCells.findIndex((c: string) =>
//       [
//         'Tot. Dur.',
//         'Total Duration'
//       ].includes(c)
//     );

//     workDurColIdx = rowCells.findIndex((c: string) =>
//       [
//         'Work Dur.'
//       ].includes(c)
//     );

//     statusColIdx = rowCells.findIndex((c: string) =>
//       [
//         'Status'
//       ].includes(c)
//     );

//     continue;
//   }


//   // ==========================================================
//   // 3. ATTENDANCE ROW
//   // ==========================================================

//   if (
//     dateColIdx === -1 ||
//     dateColIdx >= rowCells.length
//   ) {
//     continue;
//   }


//   const dateVal = rowCells[dateColIdx];


//   // ----------------------------------------------------------
//   // Validate date
//   // ----------------------------------------------------------

//   const isValidDateRow =
//     !!dateVal &&
//     (
//       dayjs(
//         dateVal,
//         [
//           'DD-MMM-YYYY',
//           'YYYY-MM-DD',
//           'DD/MM/YYYY',
//           'MM/DD/YYYY'
//         ],
//         true
//       ).isValid()

//       ||

//       /^\d{2}-[A-Za-z]{3}-\d{4}$/.test(dateVal)

//       ||

//       /^\d{4}-\d{2}-\d{2}$/.test(dateVal)

//       ||

//       /^\d{2}\/\d{2}\/\d{4}$/.test(dateVal)
//     );


//   if (!isValidDateRow || !currentEmpCode) {
//     continue;
//   }


//   // ==========================================================
//   // 4. GET EMPLOYEE SUMMARY
//   // ==========================================================

//   const summary =
//     attendanceMap.get(currentEmpCode) || {

//       employee_code: currentEmpCode,

//       total_worked_hours: 0,

//       overtime_hours: 0,

//       shortage_hours: 0,
//     };


//   // ==========================================================
//   // 5. GET RAW ATTENDANCE VALUES
//   // ==========================================================

//   const totDurStr =
//     totDurColIdx !== -1
//       ? rowCells[totDurColIdx]
//       : '';

//   const workDurStr =
//     workDurColIdx !== -1
//       ? rowCells[workDurColIdx]
//       : '';

//   const statusStr =
//     statusColIdx !== -1
//       ? rowCells[statusColIdx]
//       : '';


//   // ==========================================================
//   // 6. NORMALIZE STATUS
//   // ==========================================================

//   const normalizedStatus =
//     statusStr
//       .toLowerCase()
//       .replace(/\s+/g, ' ')
//       .trim();


//   const isAbsent =
//     normalizedStatus.includes('absent');

//   const isWeeklyOff =
//     normalizedStatus.includes('weeklyoff') ||
//     normalizedStatus.includes('weekly off');

//   const isHalfDayStatus =
//     normalizedStatus.includes('1/2') ||
//     normalizedStatus.includes('½');


//   // ==========================================================
//   // 7. PARSE WORKING HOURS
//   // ==========================================================

//   const totHours =
//     parseTimeToDecimalHours(totDurStr);

//   const workHours =
//     parseTimeToDecimalHours(workDurStr);


//   // ----------------------------------------------------------
//   // Use whichever duration is greater.
//   // ----------------------------------------------------------

//   const dailyWorkedHours =
//     Math.max(
//       totHours,
//       workHours
//     );


//   // ----------------------------------------------------------
//   // Convert to minutes to avoid floating-point errors.
//   // ----------------------------------------------------------

//   const workedMinutes =
//     Math.round(
//       dailyWorkedHours * 60
//     );



//  if (
//   isAbsent &&
//   workedMinutes > 0 &&
//   workedMinutes < 120
// ) {
//   // Count actual worked time
//   summary.total_worked_hours +=
//     workedMinutes / 60;

//   // Treat actual worked time as OT because
//   // this is an Absent biometric status but the employee
//   // actually worked.
//   summary.overtime_hours +=
//     workedMinutes / 60;

//   if (currentEmpCode === DEBUG_EMPLOYEE) {
//     console.log(
//       `🟡 ${dateVal} | ` +
//       `Absent but worked ` +
//       `${Math.floor(workedMinutes / 60)}h ` +
//       `${workedMinutes % 60}m | ` +
//       `Counted as OT | ` +
//       `Status="${statusStr}"`
//     );
//   }

//   attendanceMap.set(
//     currentEmpCode,
//     summary
//   );

//   continue;
// }



//   if (
//     isWeeklyOff ||
//     (isAbsent && workedMinutes === 0) ||
//     totDurStr === '00:00'
//   ) {

//     attendanceMap.set(
//       currentEmpCode,
//       summary
//     );

//     continue;
//   }


//   // ==========================================================
//   // 10. NO WORKING TIME
//   // ==========================================================

//   if (workedMinutes <= 0) {

//     attendanceMap.set(
//       currentEmpCode,
//       summary
//     );

//     continue;
//   }


//   // ==========================================================
//   // 11. ADD ACTUAL WORKED HOURS
//   // ==========================================================

//   summary.total_worked_hours +=
//     workedMinutes / 60;




//   let targetMinutes = 8 * 60;


//   if (
//     isHalfDayStatus &&
//     workedMinutes < 8 * 60
//   ) {

//     targetMinutes = 4 * 60;
//   }


//   // ==========================================================
//   // 13. OVERTIME
//   // ==========================================================

//   if (workedMinutes > targetMinutes) {

//     const overtimeMinutes =
//       workedMinutes -
//       targetMinutes;


//     summary.overtime_hours +=
//       overtimeMinutes / 60;


//     // --------------------------------------------------------
//     // Compact debug log
//     // --------------------------------------------------------

//     if (
//       currentEmpCode === DEBUG_EMPLOYEE
//     ) {

//       console.log(
//         `🟢 ${dateVal} | ` +
//         `Worked ${Math.floor(workedMinutes / 60)}h ` +
//         `${workedMinutes % 60}m | ` +
//         `Target ${Math.floor(targetMinutes / 60)}h ` +
//         `${targetMinutes % 60}m | ` +
//         `OT ${Math.floor(overtimeMinutes / 60)}h ` +
//         `${overtimeMinutes % 60}m | ` +
//         `Status="${statusStr}"`
//       );
//     }

//   }


//   // ==========================================================
//   // 14. SHORTAGE
//   // ==========================================================

//   else if (workedMinutes < targetMinutes) {

//     const shortageMinutes =
//       targetMinutes -
//       workedMinutes;


//     summary.shortage_hours +=
//       shortageMinutes / 60;


//     // --------------------------------------------------------
//     // Compact debug log
//     // --------------------------------------------------------

//     if (
//       currentEmpCode === DEBUG_EMPLOYEE
//     ) {

//       console.log(
//         `🔴 ${dateVal} | ` +
//         `Worked ${Math.floor(workedMinutes / 60)}h ` +
//         `${workedMinutes % 60}m | ` +
//         `Target ${Math.floor(targetMinutes / 60)}h ` +
//         `${targetMinutes % 60}m | ` +
//         `Short ${Math.floor(shortageMinutes / 60)}h ` +
//         `${shortageMinutes % 60}m | ` +
//         `Status="${statusStr}"`
//       );
//     }
//   }


//   // ==========================================================
//   // 15. SAVE EMPLOYEE SUMMARY
//   // ==========================================================

//   attendanceMap.set(
//     currentEmpCode,
//     summary
//   );
// }




//         // 5. Separate calculations for Regular and Daily Wage Staff
//         const regularStaff: any[] = [];
//         const dailyWageStaff: any[] = [];

// (dbEmployees || []).forEach((emp) => {
//   const empCodeClean = cleanEmpCode(emp.employee_code);

//   const attendance = attendanceMap.get(empCodeClean) || {
//     employee_code: emp.employee_code,
//     total_worked_hours: 0,
//     overtime_hours: 0,
//     shortage_hours: 0,
//   };

//   // Calculate active allowance sum from salary_structures using targetDateStr
//   const totalAllowance = getActiveAllowanceTotal(emp.salary_structures, targetDateStr);

//   let isDailyWage = false;
//   if (emp.is_permanently_daily === true) {
//     isDailyWage = true;
//   } else if (emp.is_daily_wage_joining_month === true) {
//     if (emp.daily_wage_until) {
//       const untilDate = dayjs(emp.daily_wage_until, ['YYYY-MM-DD', 'DD/MM/YYYY']);
//       isDailyWage = untilDate.isValid() ? untilDate.isSameOrAfter(payrollStartMonthDate, 'month') : true;
//     } else {
//       isDailyWage = true;
//     }
//   }

  
// if (isDailyWage) {
//   const totalWorkedHours = Math.round(
//     (attendance.total_worked_hours || 0) * 100
//   ) / 100;

//   // Get hourly rate from the active salary structure
//   const hourlyRate = getDailyWageRate(emp, targetDateStr);

//   if (hourlyRate <= 0) {
//     console.warn(
//       `No active daily wage rate found for ${emp.employee_code} for ${targetDateStr}`
//     );
//   }

//   const baseWages = Math.round(totalWorkedHours * hourlyRate);
//   const netPayable = Math.round(baseWages + totalAllowance);

//   dailyWageStaff.push({
//     key: emp.id,
//     employeeCode: emp.employee_code,
//     full_name: emp.full_name,
//     total_worked_hours: totalWorkedHours,
//     daily_wage_rate: hourlyRate,
//     totalAllowance: totalAllowance,
//     netPayable: netPayable,
//   });
// }
//  else {
//     const lopDaysFromDb = lopDaysMap.get(emp.id) || 0;

//     const salaryResult = calculateSalary(emp, {
//       targetDate: targetDateStr,
//       lopDays: lopDaysFromDb,
//       overtimeHours: attendance.overtime_hours || 0,
//       shortageHours: attendance.shortage_hours || 0,
//     });

//     const baseNetPayable = salaryResult?.netPayable || 0;
//     const finalNetPayable = baseNetPayable + totalAllowance;

//     regularStaff.push({
//       key: emp.id,
//       ...attendance,
//       ...salaryResult,
//       employeeCode: emp.employee_code,
//       full_name: emp.full_name,
//       totalAllowance: totalAllowance,
//       retainedAmount: salaryResult?.retainedAmount || 0,
//       netPayable: finalNetPayable,
//       total_worked_hours: Number((attendance.total_worked_hours || 0).toFixed(2)),
//       overtime_hours: Number((attendance.overtime_hours || 0).toFixed(2)),
//       shortage_hours: Number((attendance.shortage_hours || 0).toFixed(2)),
//     });
//   }
// });

//         setRegularStaffSummaries(regularStaff);
//         setDailyWageStaffSummaries(dailyWageStaff);
//         setFileUploaded(true);

//         message.success(
//           `Period Detected: ${dayjs().month(autoMonth - 1).format('MMMM')} ${autoYear}. Payroll calculated successfully!`
//         );
//       } catch (err: any) {
//         console.error(err);
//         message.error(err.message || 'An error occurred during calculation');
//       } finally {
//         setLoading(false);
//       }
//     };

//     reader.readAsArrayBuffer(file);
//     return false;
//   };




// const regularColumns = [
//   { 
//     title: 'Code', 
//     dataIndex: 'employeeCode', 
//     key: 'employeeCode',
//     width: 70,
//   },
//   { 
//     title: 'Name', 
//     dataIndex: 'full_name', 
//     key: 'full_name',
//     width: 130,
//     ellipsis: true,
//   },
//   {
//     title: 'Base',
//     dataIndex: 'baseSalary',
//     key: 'baseSalary',
//     align: 'right' as const,
//     width: 85,
//     render: (amt: number) => `${(amt || 0).toLocaleString()}`,
//   },
//   {
//     title: 'Allow.',
//     dataIndex: 'totalAllowance',
//     key: 'totalAllowance',
//     align: 'right' as const,
//     width: 75,
//     render: (amt: number) => {
//       const val = Number(amt || 0);
//       return (
//         <span style={{ color: val > 0 ? '#2e7d32' : '#8c8c8c', fontWeight: val > 0 ? 'bold' : 'normal' }}>
//           {val > 0 ? `${val.toLocaleString()}` : '₹0'}
//         </span>
//       );
//     },
//   },
//   {
//     title: 'Hours',
//     dataIndex: 'total_worked_hours',
//     key: 'total_worked_hours',
//     align: 'center' as const,
//     width: 65,
//     render: (hrs: number) => <strong>{hrs || 0}</strong>,
//   },
//   {
//     title: 'OT Hrs',
//     dataIndex: 'overtime_hours',
//     key: 'overtime_hours',
//     align: 'center' as const,
//     width: 65,
//     render: (hrs: number) => (
//       <span style={{ color: hrs > 0 ? '#2e7d32' : 'inherit', fontWeight: hrs > 0 ? 'bold' : 'normal' }}>
//         {hrs > 0 ? hrs : 0}
//       </span>
//     ),
//   },
//   {
//     title: 'OT Pay',
//     dataIndex: 'overtimePay',
//     key: 'overtimePay',
//     align: 'right' as const,
//     width: 75,
//     render: (amt: number) => (
//       <span style={{ color: amt > 0 ? '#2e7d32' : '#8c8c8c', fontWeight: amt > 0 ? 'bold' : 'normal' }}>
//         {amt > 0 ? `${amt.toLocaleString()}` : '₹0'}
//       </span>
//     ),
//   },
//   {
//     title: 'Short Hrs',
//     dataIndex: 'shortage_hours',
//     key: 'shortage_hours',
//     align: 'center' as const,
//     width: 75,
//     render: (hrs: number) => (
//       <span style={{ color: hrs > 0 ? '#ed6c02' : 'inherit', fontWeight: hrs > 0 ? 'bold' : 'normal' }}>
//         {hrs > 0 ? hrs : 0}
//       </span>
//     ),
//   },
//   {
//     title: 'Short Ded.',
//     dataIndex: 'shortageDeduction',
//     key: 'shortageDeduction',
//     align: 'right' as const,
//     width: 85,
//     render: (amt: number) => (
//       <span style={{ color: amt > 0 ? '#ed6c02' : '#8c8c8c', fontWeight: amt > 0 ? 'bold' : 'normal' }}>
//         {amt > 0 ? `${amt.toLocaleString()}` : '₹0'}
//       </span>
//     ),
//   },
//   {
//     title: 'LOP',
//     dataIndex: 'lopDays',
//     key: 'lopDays',
//     align: 'center' as const,
//     width: 55,
//     render: (days: number) => (
//       <span style={{ color: days > 0 ? '#c62828' : 'inherit', fontWeight: days > 0 ? 'bold' : 'normal' }}>
//         {days || 0}
//       </span>
//     ),
//   },
//   {
//     title: 'LOP Ded.',
//     dataIndex: 'lopDeduction',
//     key: 'lopDeduction',
//     align: 'right' as const,
//     width: 80,
//     render: (amt: number) => (
//       <span style={{ color: amt > 0 ? '#c62828' : '#8c8c8c' }}>
//         {amt > 0 ? `₹${amt.toLocaleString()}` : '₹0'}
//       </span>
//     ),
//   },
//   {
//     title: 'Ret. Ded.',
//     dataIndex: 'retainedAmount',
//     key: 'retainedAmount',
//     align: 'right' as const,
//     width: 80,
//     render: (amt: number) => (
//       <span style={{ color: amt > 0 ? '#d32f2f' : '#8c8c8c', fontWeight: amt > 0 ? 'bold' : 'normal' }}>
//         {amt > 0 ? `₹${amt.toLocaleString()}` : '₹0'}
//       </span>
//     ),
//   },
//   {
//     title: 'Net Payable',
//     dataIndex: 'netPayable',
//     key: 'netPayable',
//     align: 'right' as const,
//     width: 100,
//     render: (amt: number) => <strong>₹{(amt || 0).toLocaleString()}</strong>,
//   },
// ];;








//   const dailyWageColumns = [
//     { title: 'Emp Code', dataIndex: 'employeeCode', key: 'employeeCode' },
//     { title: 'Full Name', dataIndex: 'full_name', key: 'full_name' },
//     {
//       title: 'Hourly Rate',
//       dataIndex: 'daily_wage_rate',
//       key: 'daily_wage_rate',
//       render: (amt: number) => `₹${(amt || 0).toLocaleString()} / hr`,
//     },
//     {
//       title: 'Total Worked Hours',
//       dataIndex: 'total_worked_hours',
//       key: 'total_worked_hours',
//       render: (hrs: number) => <strong>{hrs || 0} hrs</strong>,
//     },
//     {
//       title: 'Net Payable',
//       dataIndex: 'netPayable',
//       key: 'netPayable',
//       render: (amt: number) => <strong style={{ color: '#2e7d32' }}>₹{(amt || 0).toLocaleString()}</strong>,
//     },
//   ];

//   return (
//     <div style={{ padding: '24px' }}>
//       <Card title="Upload Biometric Sheet & Calculate Payroll" style={{ marginBottom: '24px' }}>
//         <Upload beforeUpload={handleFileUpload} showUploadList={false} accept=".xlsx, .xls">
//           <Button icon={<UploadOutlined />} loading={loading} type="primary">
//             Select & Parse Biometric Excel
//           </Button>
//         </Upload>
//       </Card>

//       {/* {fileUploaded && detectedPeriod && (
//         <Card title={`Payroll Report (${dayjs().month(detectedPeriod.month - 1).format('MMMM')} ${detectedPeriod.year})`}>
//           <Tabs
//             defaultActiveKey="regular"
//             items={[
//               {
//                 key: 'regular',
//                 label: `Regular Staff (${regularStaffSummaries.length})`,
//                 children: (
//                   <Table
//                     dataSource={regularStaffSummaries}
//                     columns={regularColumns}
//                     loading={loading}
//                     pagination={{ pageSize: 10 }}
//                     scroll={{ x: true }}
//                   />
//                 ),
//               },
//               {
//                 key: 'dailyWage',
//                 label: `Daily Wage Staff (${dailyWageStaffSummaries.length})`,
//                 children: (
//                   <Table
//                     dataSource={dailyWageStaffSummaries}
//                     columns={dailyWageColumns}
//                     loading={loading}
//                     pagination={{ pageSize: 10 }}
//                     scroll={{ x: true }}
//                   />
//                 ),
//               },
//             ]}
//           />
//         </Card>
//       )} */}





//       {fileUploaded && detectedPeriod && (
//   <Card
//     title={`Payroll Report (${dayjs().month(detectedPeriod.month - 1).format('MMMM')} ${detectedPeriod.year})`}
//     extra={
//       <Button type="primary" loading={saving} onClick={handleSavePayroll}>
//         Save Payroll Records
//       </Button>
//     }
//     styles={{
//   body: {
//     overflowX: 'hidden',
//     padding: '12px',
//   },
// }}
//   >
//     <Tabs
//       defaultActiveKey="regular"
//       items={[
//         {
//           key: 'regular',
//           label: `Regular Staff (${regularStaffSummaries.length})`,
//           children: (
//             <Table
//               dataSource={regularStaffSummaries}
//               columns={regularColumns}
//               loading={loading}
//               size="small"
//               tableLayout="fixed"
//               pagination={{ pageSize: 10 }}
//             />
//           ),
//         },
//         {
//           key: 'dailyWage',
//           label: `Daily Wage Staff (${dailyWageStaffSummaries.length})`,
//           children: (
//             <Table
//               dataSource={dailyWageStaffSummaries}
//               columns={dailyWageColumns}
//               loading={loading}
//               size="small"
//               tableLayout="fixed"
//               pagination={{ pageSize: 10 }}
//             />
//           ),
//         },
//       ]}
//     />
//   </Card>
// )}
//     </div>
//   );
// }





























'use client';



import { useState } from 'react';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import * as XLSX from 'xlsx';
import { RcFile } from 'antd/es/upload';
import { message, Upload, Button, Table, Card, Tag, Tabs } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { supabase } from '@/lib/supabase';
import { calculateSalary } from '@/lib/salary-calculator';

dayjs.extend(isSameOrAfter);
dayjs.extend(customParseFormat);

interface EmployeeAttendanceSummary {
  employee_code: string;
  total_worked_hours: number;
  overtime_hours: number;
  shortage_hours: number;
}





function parseTimeToDecimalHours(timeVal: any): number {
  if (timeVal === null || timeVal === undefined || timeVal === '') {
    return 0;
  }

  // ---------------------------------------------------------
  // 1. Excel numeric time
  // Example:
  // 0.333333 = 08:00
  // 0.375000 = 09:00
  // ---------------------------------------------------------
  if (typeof timeVal === 'number') {
    if (!Number.isFinite(timeVal)) {
      return 0;
    }

    // Excel stores time as fraction of a day.
    // If it is less than 1, convert to hours.
    if (timeVal >= 0 && timeVal < 1) {
      return timeVal * 24;
    }

    // If already supplied as decimal hours
    // e.g. 8.5 = 08:30
    return timeVal;
  }

  // ---------------------------------------------------------
  // Convert everything else to string
  // ---------------------------------------------------------
  const value = String(timeVal).trim();

  if (!value) {
    return 0;
  }

  // ---------------------------------------------------------
  // 2. JavaScript Date string / Excel Date representation
  //
  // Example:
  // Sat Dec 30 1899 08:59:00 GMT+0521 (...)
  //
  // We ONLY extract HH:MM:SS.
  // We do NOT use new Date() because the timezone of
  // Excel's 1899 date can cause unexpected results.
  // ---------------------------------------------------------
  const dateTimeMatch = value.match(
    /\b(\d{1,2}):(\d{2})(?::(\d{2}))?\b/
  );

  if (
    dateTimeMatch &&
    (
      value.includes('1899') ||
      value.includes('1900') ||
      value.includes('GMT') ||
      value.includes('Standard Time')
    )
  ) {
    const hours = Number(dateTimeMatch[1]);
    const minutes = Number(dateTimeMatch[2]);
    const seconds = Number(dateTimeMatch[3] || 0);

    if (
      hours >= 0 &&
      hours <= 23 &&
      minutes >= 0 &&
      minutes <= 59 &&
      seconds >= 0 &&
      seconds <= 59
    ) {
      return hours + minutes / 60 + seconds / 3600;
    }

    return 0;
  }

  // ---------------------------------------------------------
  // 3. ISO date/time
  //
  // Example:
  // 1899-12-30T08:59:00
  // ---------------------------------------------------------
  if (value.includes('T')) {
    const isoMatch = value.match(
      /T(\d{1,2}):(\d{2})(?::(\d{2}))?/
    );

    if (isoMatch) {
      const hours = Number(isoMatch[1]);
      const minutes = Number(isoMatch[2]);
      const seconds = Number(isoMatch[3] || 0);

      if (
        hours <= 23 &&
        minutes <= 59 &&
        seconds <= 59
      ) {
        return hours + minutes / 60 + seconds / 3600;
      }
    }

    return 0;
  }

  // ---------------------------------------------------------
  // 4. Normal HH:MM or HH:MM:SS
  //
  // Examples:
  // 08:00
  // 08:59
  // 8:05
  // 08:59:30
  // ---------------------------------------------------------
  const timeMatch = value.match(
    /^(\d{1,3}):(\d{2})(?::(\d{2}))?$/
  );

  if (timeMatch) {
    const hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2]);
    const seconds = Number(timeMatch[3] || 0);

    if (
      minutes >= 0 &&
      minutes <= 59 &&
      seconds >= 0 &&
      seconds <= 59
    ) {
      return hours + minutes / 60 + seconds / 3600;
    }

    return 0;
  }

  // ---------------------------------------------------------
  // 5. Numeric text
  //
  // Example:
  // "0.333333"
  // "8.5"
  // ---------------------------------------------------------
  const numericValue = Number(value);

  if (Number.isFinite(numericValue)) {
    if (numericValue >= 0 && numericValue < 1) {
      return numericValue * 24;
    }

    return numericValue;
  }

  // Unknown format
  return 0;
}




const getDailyWageRate = (
    emp: any,
    targetDate: string
): number => {
    const target = targetDate.substring(0, 10);

    const activeStructure = (emp.salary_structures || [])
        .filter((structure: any) => {
            const effectiveFrom = String(
                structure.effective_from || ""
            ).substring(0, 10);

            const effectiveTo = structure.effective_to
                ? String(structure.effective_to).substring(0, 10)
                : null;

            return (
                effectiveFrom &&
                effectiveFrom <= target &&
                (!effectiveTo || effectiveTo >= target)
            );
        })
        .sort((a: any, b: any) =>
            String(b.effective_from).localeCompare(
                String(a.effective_from)
            )
        )[0];

    // Priority 1: Active salary structure
    const structureRate = Number(
        activeStructure?.daily_wage_rate
    ) || 0;

    if (structureRate > 0) {
        return structureRate;
    }

    // Priority 2: Employees table fallback
    return Number(emp.daily_wage_rate) || 0;
};




const cleanEmpCode = (code: any): string => {
  if (!code) return '';
  return String(code).trim().replace(/^0+/, '');
};

export default function HRSalaryCalculatorPage() {
  const [loading, setLoading] = useState<boolean>(false);
  const [regularStaffSummaries, setRegularStaffSummaries] = useState<any[]>([]);
  const [dailyWageStaffSummaries, setDailyWageStaffSummaries] = useState<any[]>([]);
  const [fileUploaded, setFileUploaded] = useState<boolean>(false);
  const [detectedPeriod, setDetectedPeriod] = useState<{ month: number; year: number } | null>(null);
  const [saving, setSaving] = useState<boolean>(false);




const handleSavePayroll = async () => {
  if (!detectedPeriod || (regularStaffSummaries.length === 0 && dailyWageStaffSummaries.length === 0)) {
    message.warning('No payroll data available to save.');
    return;
  }

  setSaving(true);

  try {
    const totalDaysInMonth = dayjs(`${detectedPeriod.year}-${detectedPeriod.month}-01`).daysInMonth();

    // 1. Prepare Regular Staff Records
    const regularRecords = regularStaffSummaries.map((emp) => {
      const grossSalary = (emp.baseSalary || 0) + (emp.totalAllowance || 0) + (emp.overtimePay || 0);

      return {
        employee_id: emp.key,
        employee_name: emp.full_name, // Added employee name
        pay_period_year: detectedPeriod.year,
        pay_period_month: detectedPeriod.month,
        present_days: Math.max(0, totalDaysInMonth - (emp.lopDays || 0)),
        total_days_in_month: totalDaysInMonth,
        salary_type: 'regular',
        applied_rate: emp.baseSalary || 0,
        per_day_rate: Number(((emp.baseSalary || 0) / totalDaysInMonth).toFixed(2)),
        gross_salary: grossSalary,
        retained_amount: emp.retainedAmount || 0,
        net_payable: emp.netPayable || 0,
        status: 'DRAFT',
      };
    });

    // 2. Prepare Daily Wage Staff Records
    const dailyRecords = dailyWageStaffSummaries.map((emp) => {
      const grossSalary = emp.netPayable || 0;

      return {
        employee_id: emp.key,
        employee_name: emp.full_name, // Added employee name
        pay_period_year: detectedPeriod.year,
        pay_period_month: detectedPeriod.month,
        present_days: Number(((emp.total_worked_hours || 0) / 8).toFixed(2)),
        total_days_in_month: totalDaysInMonth,
        salary_type: 'daily_wage',
        applied_rate: emp.daily_wage_rate || 0,
        per_day_rate: (emp.daily_wage_rate || 0) * 8,
        gross_salary: grossSalary,
        retained_amount: 0,
        net_payable: emp.netPayable || 0,
        status: 'DRAFT',
      };
    });

    const payload = [...regularRecords, ...dailyRecords];

    // 3. Upsert into Supabase
    const { error } = await supabase
      .schema('leave_management')
      .from('payrolls')
      .upsert(payload, {
        onConflict: 'employee_id,pay_period_year,pay_period_month',
      });

    if (error) throw new Error(error.message);

    message.success(
      `Payroll saved successfully for ${dayjs()
        .month(detectedPeriod.month - 1)
        .format('MMMM')} ${detectedPeriod.year}!`
    );
  } catch (err: any) {
    console.error('Error saving payroll:', err);
    message.error(`Failed to save payroll: ${err.message}`);
  } finally {
    setSaving(false);
  }
};




  const handleFileUpload = (file: RcFile): boolean => {
    setLoading(true);
    setRegularStaffSummaries([]);
    setDailyWageStaffSummaries([]);
    setFileUploaded(false);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // 1. Detect Month & Year across all file formats
        let detectedMonth: number | null = null;
        let detectedYear: number | null = null;

        for (const row of rawRows) {
          if (!row || row.length === 0) continue;
          const rowCells = row.map((cell: any) =>
            cell !== undefined && cell !== null ? String(cell).trim() : ''
          );
          const rowText = rowCells.join(' ');

          const rangeMatch = rowText.match(/([A-Za-z]{3}|\d{1,2})[\s\/-]\d{1,2}[\s\/-]\d{2,4}\s+To\s+([A-Za-z]{3}|\d{1,2})[\s\/-]\d{1,2}[\s\/-]\d{2,4}/i);
          if (rangeMatch) {
            const parts = rangeMatch[0].split(/\s+To\s+/i);
            const pDate = dayjs(parts[0].trim(), ['DD-MMM-YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY', 'DD/MM/YYYY']);
            if (pDate.isValid()) {
              detectedMonth = pDate.month() + 1;
              detectedYear = pDate.year();
              break;
            }
          }

          for (const cell of rowCells) {
            if (!cell || ['Att. Date', 'Date', 'InTime', 'OutTime'].includes(cell)) continue;
            if (/^\d{2}-[A-Za-z]{3}-\d{4}$/.test(cell) || /^\d{4}-\d{2}-\d{2}$/.test(cell) || /^\d{2}\/\d{2}\/\d{4}$/.test(cell)) {
              const pDate = dayjs(cell, ['DD-MMM-YYYY', 'YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY']);
              if (pDate.isValid()) {
                detectedMonth = pDate.month() + 1;
                detectedYear = pDate.year();
                break;
              }
            }
          }
          if (detectedMonth && detectedYear) break;
        }

        const autoMonth = detectedMonth || dayjs().month() + 1;
        const autoYear = detectedYear || dayjs().year();
        setDetectedPeriod({ month: autoMonth, year: autoYear });

        const targetDateStr = `${autoYear}-${String(autoMonth).padStart(2, '0')}-01`;
        const payrollStartMonthDate = dayjs(targetDateStr);

        // 2. Fetch staff employees
       // 1. Fetch employees
// 1. Fetch staff employees
const { data: dbEmployees, error: dbError } = await supabase
  .schema('leave_management')
  .from('employees')
  .select(`
    id,
    employee_code,
    full_name,
    joining_date,
    probation_end_date,
    role,
    normal_salary,
    probation_salary,
    retention_amount,
    is_daily_wage_joining_month,
    daily_wage_until,
    is_permanently_daily,
    daily_wage_rate,
    salary_structures (
        stage_name,
        base_salary,
        daily_wage_rate,
        effective_from,
        effective_to,
        hra_amount,
        mobile_recharge_amount,
        health_insurance_amount,
        allowance_effective_from
    )
  `)
  .eq('role', 'staff');

if (dbError) throw new Error(`Could not fetch employee configurations: ${dbError.message}`);

// 2. Fetch employee allowances directly
const { data: dbAllowances, error: allowanceError } = await supabase
  .schema('leave_management')
  .from('employee_allowances')
  .select('*'); // Select all fields to avoid column mismatch issues

if (allowanceError) {
  console.warn('Could not fetch allowances:', allowanceError.message);
}

// 3. Populate Allowances Map with flexible status checking
const allowancesMap = new Map<string, number>();

(dbAllowances || []).forEach((a: any) => {
  // Support boolean true, string 'true', or missing/null is_active
  const isActive =
    a.is_active === undefined ||
    a.is_active === null ||
    a.is_active === true ||
    String(a.is_active).toLowerCase() === 'true';

  const amount = Number(a.amount || a.allowance_amount || 0);

  if (isActive && amount > 0) {
    const empId = a.employee_id || a.emp_id;
    if (empId) {
      const currentTotal = allowancesMap.get(empId) || 0;
      allowancesMap.set(empId, currentTotal + amount);
    }
  }
});



function getActiveAllowanceTotal(salaryStructures: any[], targetDateStr: string): number {
  if (!salaryStructures || salaryStructures.length === 0) return 0;

  const targetDate = dayjs(targetDateStr);

  // Find the active salary structure for the payroll period
  const activeStructure = salaryStructures.find((struct) => {
    const effectiveFrom = struct.effective_from ? dayjs(struct.effective_from) : null;
    const effectiveTo = struct.effective_to ? dayjs(struct.effective_to) : null;

    const isAfterStart = !effectiveFrom || effectiveFrom.isBefore(targetDate, 'day') || effectiveFrom.isSame(targetDate, 'day');
    const isBeforeEnd = !effectiveTo || effectiveTo.isAfter(targetDate, 'day') || effectiveTo.isSame(targetDate, 'day');

    return isAfterStart && isBeforeEnd;
  }) || salaryStructures[0]; // Fallback to first record if single record exists

  if (!activeStructure) return 0;

  // Verify allowance_effective_from date
  const allowanceEffectiveFrom = activeStructure.allowance_effective_from 
    ? dayjs(activeStructure.allowance_effective_from) 
    : (activeStructure.effective_from ? dayjs(activeStructure.effective_from) : null);

  const isAllowanceActive = !allowanceEffectiveFrom || allowanceEffectiveFrom.isBefore(targetDate, 'day') || allowanceEffectiveFrom.isSame(targetDate, 'day');

  if (!isAllowanceActive) return 0;

  // Sum up all allowance columns from the salary_structures table
  const hra = Number(activeStructure.hra_amount || 0);
  const mobile = Number(activeStructure.mobile_recharge_amount || 0);
  const health = Number(activeStructure.health_insurance_amount || 0);

  return hra + mobile + health;
}




// ============================================================
// 3. FETCH LOP RECORDS FOR SELECTED PAYROLL MONTH
// ============================================================

const { data: lopRecords, error: lopError } = await supabase
  .schema('leave_management')
  .from('leaves')
  .select(`
    employee_id,
    half,
    allocated_type,
    allocation_source_type,
    allocation_source_year,
    allocation_source_month
  `)
  .eq('allocation_source_year', autoYear)
  .eq('allocation_source_month', autoMonth)
  .ilike('allocation_source_type', 'lop');

if (lopError) {
  throw new Error(`Could not fetch LOP records: ${lopError.message}`);
}

// ============================================================
// 4. BUILD LOP DAYS MAP
// ============================================================

const lopDaysMap = new Map<string, number>();

(lopRecords || []).forEach((rec: any) => {
  if (!rec.employee_id) return;

  const allocatedType = String(rec.allocated_type || '').toUpperCase();
  const sourceType = String(rec.allocation_source_type || '').toUpperCase();

  const isLop =
    allocatedType.startsWith('LOP') ||
    sourceType === 'LOP';

  if (!isLop) return;

  const halfStr = String(rec.half || '').toUpperCase();

  let dayWeight = 1;

  if (
    halfStr === '1H' ||
    halfStr === '2H' ||
    allocatedType.includes('_1H_') ||
    allocatedType.includes('_2H_')
  ) {
    dayWeight = 0.5;
  }

  const currentTotal = lopDaysMap.get(rec.employee_id) || 0;

  lopDaysMap.set(
    rec.employee_id,
    Number((currentTotal + dayWeight).toFixed(2))
  );
});

// // ============================================================
// // DEBUG: NIMA ONLY
// // ============================================================

// const NIMA_ID = '7c1d433b-f664-4285-b3e5-3713b3ac3286';

// console.log(
//   'NIMA NOVEMBER LOP RECORDS:',
//   (lopRecords || []).filter(
//     (rec: any) => rec.employee_id === NIMA_ID
//   )
// );

// console.log(
//   'NIMA LOP TOTAL:',
//   lopDaysMap.get(NIMA_ID) || 0
// );

// console.log(
//   'FINAL LOP MAP:',
//   Array.from(lopDaysMap.entries())
// );



// ============================================================
// 4. Multi-Format Biometric Parser
// ============================================================

let currentEmpCode = '';

let dateColIdx = -1;
let totDurColIdx = -1;
let workDurColIdx = -1;
let statusColIdx = -1;

// Ensure the map starts completely fresh
const attendanceMap = new Map<string, EmployeeAttendanceSummary>();

// ------------------------------------------------------------
// DEBUG EMPLOYEE
// Change this to another employee code when required.
// Set to '' to disable debug logs completely.
// ------------------------------------------------------------
const DEBUG_EMPLOYEE = 'EXR1011';


// ============================================================
// PROCESS EVERY EXCEL ROW
// ============================================================

for (const row of rawRows) {

  if (!row || row.length === 0) continue;

  // ----------------------------------------------------------
  // Convert all cells to clean strings
  // ----------------------------------------------------------
  const rowCells = row.map((cell: any) =>
    cell !== undefined && cell !== null
      ? String(cell).trim()
      : ''
  );


  // ==========================================================
  // 1. EMPLOYEE CODE HEADER
  // ==========================================================

  const empCodeIdx = rowCells.findIndex((c: string) =>
    [
      'Emp Code:',
      'Employee Code:',
      'Emp Code',
      'Employee Code'
    ].includes(c)
  );

  if (empCodeIdx !== -1) {

    let extractedCode = '';

    for (
      let k = empCodeIdx + 1;
      k < rowCells.length;
      k++
    ) {

      if (
        rowCells[k] &&
        !rowCells[k].startsWith('Employee Name') &&
        !rowCells[k].startsWith('Name')
      ) {
        extractedCode = rowCells[k];
        break;
      }
    }

    if (extractedCode) {

      currentEmpCode = cleanEmpCode(extractedCode);

      // ------------------------------------------------------
      // Start a fresh summary for this employee
      // ------------------------------------------------------
      if (!attendanceMap.has(currentEmpCode)) {

        attendanceMap.set(currentEmpCode, {
          employee_code: currentEmpCode,
          total_worked_hours: 0,
          overtime_hours: 0,
          shortage_hours: 0,
        });
      }
    }

    continue;
  }


  // ==========================================================
  // 2. ATTENDANCE TABLE HEADER
  // ==========================================================

  const hasDateHeader = rowCells.some((c: string) =>
    [
      'Att. Date',
      'Date'
    ].includes(c)
  );

  const hasDurationHeader = rowCells.some((c: string) =>
    [
      'Tot. Dur.',
      'Total Duration',
      'Work Dur.'
    ].includes(c)
  );


  if (hasDateHeader || hasDurationHeader) {

    dateColIdx = rowCells.findIndex((c: string) =>
      [
        'Att. Date',
        'Date'
      ].includes(c)
    );

    totDurColIdx = rowCells.findIndex((c: string) =>
      [
        'Tot. Dur.',
        'Total Duration'
      ].includes(c)
    );

    workDurColIdx = rowCells.findIndex((c: string) =>
      [
        'Work Dur.'
      ].includes(c)
    );

    statusColIdx = rowCells.findIndex((c: string) =>
      [
        'Status'
      ].includes(c)
    );

    continue;
  }


  // ==========================================================
  // 3. ATTENDANCE ROW
  // ==========================================================

  if (
    dateColIdx === -1 ||
    dateColIdx >= rowCells.length
  ) {
    continue;
  }


  const dateVal = rowCells[dateColIdx];


  // ----------------------------------------------------------
  // Validate date
  // ----------------------------------------------------------

  const isValidDateRow =
    !!dateVal &&
    (
      dayjs(
        dateVal,
        [
          'DD-MMM-YYYY',
          'YYYY-MM-DD',
          'DD/MM/YYYY',
          'MM/DD/YYYY'
        ],
        true
      ).isValid()

      ||

      /^\d{2}-[A-Za-z]{3}-\d{4}$/.test(dateVal)

      ||

      /^\d{4}-\d{2}-\d{2}$/.test(dateVal)

      ||

      /^\d{2}\/\d{2}\/\d{4}$/.test(dateVal)
    );


  if (!isValidDateRow || !currentEmpCode) {
    continue;
  }


  // ==========================================================
  // 4. GET EMPLOYEE SUMMARY
  // ==========================================================

  const summary =
    attendanceMap.get(currentEmpCode) || {

      employee_code: currentEmpCode,

      total_worked_hours: 0,

      overtime_hours: 0,

      shortage_hours: 0,
    };


  // ==========================================================
  // 5. GET RAW ATTENDANCE VALUES
  // ==========================================================

  const totDurStr =
    totDurColIdx !== -1
      ? rowCells[totDurColIdx]
      : '';

  const workDurStr =
    workDurColIdx !== -1
      ? rowCells[workDurColIdx]
      : '';

  const statusStr =
    statusColIdx !== -1
      ? rowCells[statusColIdx]
      : '';


  // ==========================================================
  // 6. NORMALIZE STATUS
  // ==========================================================

  const normalizedStatus =
    statusStr
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();


  const isAbsent =
    normalizedStatus.includes('absent');

  const isWeeklyOff =
    normalizedStatus.includes('weeklyoff') ||
    normalizedStatus.includes('weekly off');

  const isHalfDayStatus =
    normalizedStatus.includes('1/2') ||
    normalizedStatus.includes('½');


  // ==========================================================
  // 7. PARSE WORKING HOURS
  // ==========================================================

  const totHours =
    parseTimeToDecimalHours(totDurStr);

  const workHours =
    parseTimeToDecimalHours(workDurStr);


  // ----------------------------------------------------------
  // Use whichever duration is greater.
  // ----------------------------------------------------------

  const dailyWorkedHours =
    Math.max(
      totHours,
      workHours
    );


  // ----------------------------------------------------------
  // Convert to minutes to avoid floating-point errors.
  // ----------------------------------------------------------

  const workedMinutes =
    Math.round(
      dailyWorkedHours * 60
    );



 if (
  isAbsent &&
  workedMinutes > 0 &&
  workedMinutes < 120
) {
  // Count actual worked time
  summary.total_worked_hours +=
    workedMinutes / 60;

  // Treat actual worked time as OT because
  // this is an Absent biometric status but the employee
  // actually worked.
  summary.overtime_hours +=
    workedMinutes / 60;

  if (currentEmpCode === DEBUG_EMPLOYEE) {
    console.log(
      `🟡 ${dateVal} | ` +
      `Absent but worked ` +
      `${Math.floor(workedMinutes / 60)}h ` +
      `${workedMinutes % 60}m | ` +
      `Counted as OT | ` +
      `Status="${statusStr}"`
    );
  }

  attendanceMap.set(
    currentEmpCode,
    summary
  );

  continue;
}



  if (
    isWeeklyOff ||
    (isAbsent && workedMinutes === 0) ||
    totDurStr === '00:00'
  ) {

    attendanceMap.set(
      currentEmpCode,
      summary
    );

    continue;
  }


  // ==========================================================
  // 10. NO WORKING TIME
  // ==========================================================

  if (workedMinutes <= 0) {

    attendanceMap.set(
      currentEmpCode,
      summary
    );

    continue;
  }


  // ==========================================================
  // 11. ADD ACTUAL WORKED HOURS
  // ==========================================================

  summary.total_worked_hours +=
    workedMinutes / 60;




  let targetMinutes = 8 * 60;


  if (
    isHalfDayStatus &&
    workedMinutes < 8 * 60
  ) {

    targetMinutes = 4 * 60;
  }


  // ==========================================================
  // 13. OVERTIME
  // ==========================================================

  if (workedMinutes > targetMinutes) {

    const overtimeMinutes =
      workedMinutes -
      targetMinutes;


    summary.overtime_hours +=
      overtimeMinutes / 60;


    // --------------------------------------------------------
    // Compact debug log
    // --------------------------------------------------------

    if (
      currentEmpCode === DEBUG_EMPLOYEE
    ) {

      console.log(
        `🟢 ${dateVal} | ` +
        `Worked ${Math.floor(workedMinutes / 60)}h ` +
        `${workedMinutes % 60}m | ` +
        `Target ${Math.floor(targetMinutes / 60)}h ` +
        `${targetMinutes % 60}m | ` +
        `OT ${Math.floor(overtimeMinutes / 60)}h ` +
        `${overtimeMinutes % 60}m | ` +
        `Status="${statusStr}"`
      );
    }

  }


  // ==========================================================
  // 14. SHORTAGE
  // ==========================================================

  else if (workedMinutes < targetMinutes) {

    const shortageMinutes =
      targetMinutes -
      workedMinutes;


    summary.shortage_hours +=
      shortageMinutes / 60;


    // --------------------------------------------------------
    // Compact debug log
    // --------------------------------------------------------

    if (
      currentEmpCode === DEBUG_EMPLOYEE
    ) {

      console.log(
        `🔴 ${dateVal} | ` +
        `Worked ${Math.floor(workedMinutes / 60)}h ` +
        `${workedMinutes % 60}m | ` +
        `Target ${Math.floor(targetMinutes / 60)}h ` +
        `${targetMinutes % 60}m | ` +
        `Short ${Math.floor(shortageMinutes / 60)}h ` +
        `${shortageMinutes % 60}m | ` +
        `Status="${statusStr}"`
      );
    }
  }


  // ==========================================================
  // 15. SAVE EMPLOYEE SUMMARY
  // ==========================================================

  attendanceMap.set(
    currentEmpCode,
    summary
  );
}




        // 5. Separate calculations for Regular and Daily Wage Staff
        const regularStaff: any[] = [];
        const dailyWageStaff: any[] = [];

(dbEmployees || []).forEach((emp) => {
  const empCodeClean = cleanEmpCode(emp.employee_code);

  const attendance = attendanceMap.get(empCodeClean) || {
    employee_code: emp.employee_code,
    total_worked_hours: 0,
    overtime_hours: 0,
    shortage_hours: 0,
  };

  // Calculate active allowance sum from salary_structures using targetDateStr
  const totalAllowance = getActiveAllowanceTotal(emp.salary_structures, targetDateStr);

  let isDailyWage = false;
  if (emp.is_permanently_daily === true) {
    isDailyWage = true;
  } else if (emp.is_daily_wage_joining_month === true) {
    if (emp.daily_wage_until) {
      const untilDate = dayjs(emp.daily_wage_until, ['YYYY-MM-DD', 'DD/MM/YYYY']);
      isDailyWage = untilDate.isValid() ? untilDate.isSameOrAfter(payrollStartMonthDate, 'month') : true;
    } else {
      isDailyWage = true;
    }
  }

  
if (isDailyWage) {
  const totalWorkedHours = Math.round(
    (attendance.total_worked_hours || 0) * 100
  ) / 100;

  // Get hourly rate from the active salary structure
  const hourlyRate = getDailyWageRate(emp, targetDateStr);

  if (hourlyRate <= 0) {
    console.warn(
      `No active daily wage rate found for ${emp.employee_code} for ${targetDateStr}`
    );
  }

  const baseWages = Math.round(totalWorkedHours * hourlyRate);
  const netPayable = Math.round(baseWages + totalAllowance);

  dailyWageStaff.push({
    key: emp.id,
    employeeCode: emp.employee_code,
    full_name: emp.full_name,
    total_worked_hours: totalWorkedHours,
    daily_wage_rate: hourlyRate,
    totalAllowance: totalAllowance,
    netPayable: netPayable,
  });
}
 else {
    const lopDaysFromDb = lopDaysMap.get(emp.id) || 0;

    const salaryResult = calculateSalary(emp, {
      targetDate: targetDateStr,
      lopDays: lopDaysFromDb,
      overtimeHours: attendance.overtime_hours || 0,
      shortageHours: attendance.shortage_hours || 0,
    });

    const baseNetPayable = salaryResult?.netPayable || 0;
    const finalNetPayable = baseNetPayable + totalAllowance;

    regularStaff.push({
      key: emp.id,
      ...attendance,
      ...salaryResult,
      employeeCode: emp.employee_code,
      full_name: emp.full_name,
      totalAllowance: totalAllowance,
      retainedAmount: salaryResult?.retainedAmount || 0,
      netPayable: finalNetPayable,
      total_worked_hours: Number((attendance.total_worked_hours || 0).toFixed(2)),
      overtime_hours: Number((attendance.overtime_hours || 0).toFixed(2)),
      shortage_hours: Number((attendance.shortage_hours || 0).toFixed(2)),
    });
  }
});

        setRegularStaffSummaries(regularStaff);
        setDailyWageStaffSummaries(dailyWageStaff);
        setFileUploaded(true);

        message.success(
          `Period Detected: ${dayjs().month(autoMonth - 1).format('MMMM')} ${autoYear}. Payroll calculated successfully!`
        );
      } catch (err: any) {
        console.error(err);
        message.error(err.message || 'An error occurred during calculation');
      } finally {
        setLoading(false);
      }
    };

    reader.readAsArrayBuffer(file);
    return false;
  };




const regularColumns = [
  { 
    title: 'Code', 
    dataIndex: 'employeeCode', 
    key: 'employeeCode',
    width: 70,
  },
  { 
    title: 'Name', 
    dataIndex: 'full_name', 
    key: 'full_name',
    width: 130,
    ellipsis: true,
  },
  {
    title: 'Base',
    dataIndex: 'baseSalary',
    key: 'baseSalary',
    align: 'right' as const,
    width: 85,
    render: (amt: number) => `${(amt || 0).toLocaleString()}`,
  },
  {
    title: 'Allow.',
    dataIndex: 'totalAllowance',
    key: 'totalAllowance',
    align: 'right' as const,
    width: 75,
    render: (amt: number) => {
      const val = Number(amt || 0);
      return (
        <span style={{ color: val > 0 ? '#2e7d32' : '#8c8c8c', fontWeight: val > 0 ? 'bold' : 'normal' }}>
          {val > 0 ? `${val.toLocaleString()}` : '₹0'}
        </span>
      );
    },
  },
  {
    title: 'Hours',
    dataIndex: 'total_worked_hours',
    key: 'total_worked_hours',
    align: 'center' as const,
    width: 65,
    render: (hrs: number) => <strong>{hrs || 0}</strong>,
  },
  {
    title: 'OT Hrs',
    dataIndex: 'overtime_hours',
    key: 'overtime_hours',
    align: 'center' as const,
    width: 65,
    render: (hrs: number) => (
      <span style={{ color: hrs > 0 ? '#2e7d32' : 'inherit', fontWeight: hrs > 0 ? 'bold' : 'normal' }}>
        {hrs > 0 ? hrs : 0}
      </span>
    ),
  },
  {
    title: 'OT Pay',
    dataIndex: 'overtimePay',
    key: 'overtimePay',
    align: 'right' as const,
    width: 75,
    render: (amt: number) => (
      <span style={{ color: amt > 0 ? '#2e7d32' : '#8c8c8c', fontWeight: amt > 0 ? 'bold' : 'normal' }}>
        {amt > 0 ? `${amt.toLocaleString()}` : '₹0'}
      </span>
    ),
  },
  {
    title: 'Short Hrs',
    dataIndex: 'shortage_hours',
    key: 'shortage_hours',
    align: 'center' as const,
    width: 75,
    render: (hrs: number) => (
      <span style={{ color: hrs > 0 ? '#ed6c02' : 'inherit', fontWeight: hrs > 0 ? 'bold' : 'normal' }}>
        {hrs > 0 ? hrs : 0}
      </span>
    ),
  },
  {
    title: 'Short Ded.',
    dataIndex: 'shortageDeduction',
    key: 'shortageDeduction',
    align: 'right' as const,
    width: 85,
    render: (amt: number) => (
      <span style={{ color: amt > 0 ? '#ed6c02' : '#8c8c8c', fontWeight: amt > 0 ? 'bold' : 'normal' }}>
        {amt > 0 ? `${amt.toLocaleString()}` : '₹0'}
      </span>
    ),
  },
  {
    title: 'LOP',
    dataIndex: 'lopDays',
    key: 'lopDays',
    align: 'center' as const,
    width: 55,
    render: (days: number) => (
      <span style={{ color: days > 0 ? '#c62828' : 'inherit', fontWeight: days > 0 ? 'bold' : 'normal' }}>
        {days || 0}
      </span>
    ),
  },
  {
    title: 'LOP Ded.',
    dataIndex: 'lopDeduction',
    key: 'lopDeduction',
    align: 'right' as const,
    width: 80,
    render: (amt: number) => (
      <span style={{ color: amt > 0 ? '#c62828' : '#8c8c8c' }}>
        {amt > 0 ? `₹${amt.toLocaleString()}` : '₹0'}
      </span>
    ),
  },
  {
    title: 'Ret. Ded.',
    dataIndex: 'retainedAmount',
    key: 'retainedAmount',
    align: 'right' as const,
    width: 80,
    render: (amt: number) => (
      <span style={{ color: amt > 0 ? '#d32f2f' : '#8c8c8c', fontWeight: amt > 0 ? 'bold' : 'normal' }}>
        {amt > 0 ? `₹${amt.toLocaleString()}` : '₹0'}
      </span>
    ),
  },
  {
    title: 'Net Payable',
    dataIndex: 'netPayable',
    key: 'netPayable',
    align: 'right' as const,
    width: 100,
    render: (amt: number) => <strong>₹{(amt || 0).toLocaleString()}</strong>,
  },
];;








  const dailyWageColumns = [
    { title: 'Emp Code', dataIndex: 'employeeCode', key: 'employeeCode' },
    { title: 'Full Name', dataIndex: 'full_name', key: 'full_name' },
    {
      title: 'Hourly Rate',
      dataIndex: 'daily_wage_rate',
      key: 'daily_wage_rate',
      render: (amt: number) => `₹${(amt || 0).toLocaleString()} / hr`,
    },
    {
      title: 'Total Worked Hours',
      dataIndex: 'total_worked_hours',
      key: 'total_worked_hours',
      render: (hrs: number) => <strong>{hrs || 0} hrs</strong>,
    },
    {
      title: 'Net Payable',
      dataIndex: 'netPayable',
      key: 'netPayable',
      render: (amt: number) => <strong style={{ color: '#2e7d32' }}>₹{(amt || 0).toLocaleString()}</strong>,
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card title="Upload Biometric Sheet & Calculate Payroll" style={{ marginBottom: '24px' }}>
        <Upload beforeUpload={handleFileUpload} showUploadList={false} accept=".xlsx, .xls">
          <Button icon={<UploadOutlined />} loading={loading} type="primary">
            Select & Parse Biometric Excel
          </Button>
        </Upload>
      </Card>

      {/* {fileUploaded && detectedPeriod && (
        <Card title={`Payroll Report (${dayjs().month(detectedPeriod.month - 1).format('MMMM')} ${detectedPeriod.year})`}>
          <Tabs
            defaultActiveKey="regular"
            items={[
              {
                key: 'regular',
                label: `Regular Staff (${regularStaffSummaries.length})`,
                children: (
                  <Table
                    dataSource={regularStaffSummaries}
                    columns={regularColumns}
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: true }}
                  />
                ),
              },
              {
                key: 'dailyWage',
                label: `Daily Wage Staff (${dailyWageStaffSummaries.length})`,
                children: (
                  <Table
                    dataSource={dailyWageStaffSummaries}
                    columns={dailyWageColumns}
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: true }}
                  />
                ),
              },
            ]}
          />
        </Card>
      )} */}





      {fileUploaded && detectedPeriod && (
  <Card
    title={`Payroll Report (${dayjs().month(detectedPeriod.month - 1).format('MMMM')} ${detectedPeriod.year})`}
    extra={
      <Button type="primary" loading={saving} onClick={handleSavePayroll}>
        Save Payroll Records
      </Button>
    }
    styles={{
  body: {
    overflowX: 'hidden',
    padding: '12px',
  },
}}
  >
    <Tabs
      defaultActiveKey="regular"
      items={[
        {
          key: 'regular',
          label: `Regular Staff (${regularStaffSummaries.length})`,
          children: (
            <Table
              dataSource={regularStaffSummaries}
              columns={regularColumns}
              loading={loading}
              size="small"
              tableLayout="fixed"
              pagination={{ pageSize: 10 }}
            />
          ),
        },
        {
          key: 'dailyWage',
          label: `Daily Wage Staff (${dailyWageStaffSummaries.length})`,
          children: (
            <Table
              dataSource={dailyWageStaffSummaries}
              columns={dailyWageColumns}
              loading={loading}
              size="small"
              tableLayout="fixed"
              pagination={{ pageSize: 10 }}
            />
          ),
        },
      ]}
    />
  </Card>
)}
    </div>
  );
}

