

// // ////////working code perfectly on 20-08-2026//////




// "use client";

// import { useState } from "react";
// import {
//     Upload,
//     Button,
//     Table,
//     Card,
//     Tag,
//     message,
//     Space,
//     Typography,
//     Alert,
//     Statistic,
//     Row,
//     Col,
//     List,
// } from "antd";
// import {
//     UploadOutlined,
//     AlertOutlined,
//     UserDeleteOutlined,
//     InfoCircleOutlined,
//     UserOutlined,
//     SyncOutlined,
// } from "@ant-design/icons";
// import { supabase } from "@/lib/supabase";
// import * as XLSX from "xlsx";
// import dayjs from "dayjs";
// import type { RcFile } from "antd/es/upload/interface";

// const { Title, Text } = Typography;

// const FINANCIAL_MONTHS = [
//     { name: "APR", index: 3 }, { name: "MAY", index: 4 }, { name: "JUN", index: 5 },
//     { name: "JUL", index: 6 }, { name: "AUG", index: 7 }, { name: "SEP", index: 8 },
//     { name: "OCT", index: 9 }, { name: "NOV", index: 10 }, { name: "DEC", index: 11 },
//     { name: "JAN", index: 0 }, { name: "FEB", index: 1 }, { name: "MAR", index: 2 },
// ];

// interface DiscrepancyRow {
//     key: string;
//     employee_code: string;
//     full_name: string;
//     leave_date: string;
//     leave_id: string;
//     excel_status: string;
//     db_status: string;
//     allocated_type: string;
//     is_match: boolean;
//     issue_type: "MATCHED" | "UNAUTHORIZED_CREATED" | "INVALID_EMP_CODE";
// }

// interface StaffSummary {
//     employee_code: string;
//     full_name: string;
//     total_leaves: number;
// }

// interface LeaveSlot {
//     year: number;
//     monthIndex: number;
//     half: "1H" | "2H";
//     usedDate: string | null;
// }

// // Helper to determine if financial month A comes before or is equal to financial month B (Apr -> Mar cycle)
// const isFinancialMonthBeforeOrSame = (checkMonthIdx: number, leaveMonthIdx: number): boolean => {
//     const getFinancialOrder = (m: number) => (m >= 3 ? m - 3 : m + 9);
//     return getFinancialOrder(checkMonthIdx) <= getFinancialOrder(leaveMonthIdx);
// };







// const decideLeaveType = (
//     pools: any,
//     leaveDay: dayjs.Dayjs,
//     employee: any,
//     allLeaves: any[],
//     currentHalf: "1H" | "2H"
// ): string => {

//     const leaveMonth = leaveDay.month();
//     const leaveYear = leaveDay.year();
//     const leaveDateStr = leaveDay.format("YYYY-MM-DD");

//     const joiningDate = employee.joining_date
//         ? dayjs(employee.joining_date)
//         : dayjs(0);

//     // -------------------------------------------------------------
//     // DAILY WAGE JOINING MONTH FLAG
//     // Check solely if employee has daily wage joining month active
//     // -------------------------------------------------------------
//     const isDailyWageJoiningMonth =
//         employee.is_daily_wage_joining_month === true ||
//         String(employee.is_daily_wage_joining_month) === "true";

//     // -------------------------------------------------------------
//     // BEFORE JOINING DATE (If leave date is literally before they joined)
//     // -------------------------------------------------------------
//     if (leaveDay.isBefore(joiningDate, "day")) {
//         return `lop_${leaveYear}_${String(leaveMonth + 1).padStart(2, "0")}`;
//     }

//     // -------------------------------------------------------------
//     // DAILY WAGE JOINING MONTH
//     // Don't allocate CL/SL/EL during joining month if flag is set.
//     // Return empty string so no regular leave/LOP is auto-created here.
//     // -------------------------------------------------------------
// const dailyWageUntil = employee.daily_wage_until
//     ? dayjs(employee.daily_wage_until).endOf("month")
//     : null;

// // Any leave falling within the daily wage period
// if (
//     isDailyWageJoiningMonth &&
//     dailyWageUntil &&
//     (
//         leaveDay.isBefore(dailyWageUntil, "day") ||
//         leaveDay.isSame(dailyWageUntil, "day")
//     )
// ) {
//     // No CL / SL / EL / LOP
//     return "";
// }

//     // -------------------------------------------------------------
//     // HELPER
//     // -------------------------------------------------------------
//     const findAndConsumeSlot = (
//         pool: any[],
//         targetMonthIndex: number,
//         targetYear: number,
//         half: string
//     ) => {
//         return pool?.find((s: any) => {
//             if (s.usedDate) return false;
//             if (s.monthIndex !== targetMonthIndex) return false;
//             if (s.half !== half) return false;

//             const slotYear = s.year
//                 ? parseInt(String(s.year), 10)
//                 : null;

//             if (slotYear !== null && slotYear !== targetYear)
//                 return false;

//             return true;
//         });
//     };

//     // -------------------------------------------------------------
//     // CASUAL
//     // -------------------------------------------------------------
//     if (pools.casual) {

//         const sortedMonths = [...FINANCIAL_MONTHS]
//             .filter(m => isFinancialMonthBeforeOrSame(m.index, leaveMonth))
//             .sort((a, b) =>
//                 a.index === leaveMonth ? -1 :
//                     b.index === leaveMonth ? 1 : 0
//             );

//         for (const m of sortedMonths) {

//             const targetYear =
//                 m.index < 3 && leaveMonth >= 3
//                     ? leaveYear + 1
//                     : (m.index >= 3 && leaveMonth < 3
//                         ? leaveYear - 1
//                         : leaveYear);

//             const slot = findAndConsumeSlot(
//                 pools.casual,
//                 m.index,
//                 targetYear,
//                 currentHalf
//             );

//             if (slot) {
//                 slot.usedDate = leaveDateStr;
//                 return `casual_allocated_${targetYear}_${String(m.index + 1).padStart(2, "0")}`;
//             }
//         }
//     }




// if (pools.sick) {

//     const sortedMonths = [...FINANCIAL_MONTHS]
//         .filter(m => isFinancialMonthBeforeOrSame(m.index, leaveMonth))
//         .sort((a, b) =>
//             a.index === leaveMonth ? -1 :
//             b.index === leaveMonth ? 1 : 0
//         );

//     for (const m of sortedMonths) {

//         const targetYear =
//             m.index < 3 && leaveMonth >= 3
//                 ? leaveYear + 1
//                 : (m.index >= 3 && leaveMonth < 3
//                     ? leaveYear - 1
//                     : leaveYear);

//         // ONLY SAME HALF
//         const slot = findAndConsumeSlot(
//             pools.sick,
//             m.index,
//             targetYear,
//             currentHalf
//         );

//         if (slot) {
//             slot.usedDate = leaveDateStr;

//             return `sick_allocated_${targetYear}_${String(m.index + 1).padStart(2, "0")}`;
//         }
//     }
// }



//     // -------------------------------------------------------------
//     // EARNED
//     // -------------------------------------------------------------
//     for (const m of FINANCIAL_MONTHS) {

//         if (!isFinancialMonthBeforeOrSame(m.index, leaveMonth))
//             break;

//         const targetYear =
//             m.index < 3 && leaveMonth >= 3
//                 ? leaveYear + 1
//                 : (m.index >= 3 && leaveMonth < 3
//                     ? leaveYear - 1
//                     : leaveYear);

//         const monthStartDate = dayjs(
//             `${targetYear}-${String(m.index + 1).padStart(2, "0")}-01`
//         );

//         if (
//             monthStartDate.endOf("month").isBefore(joiningDate)
//         ) {
//             continue;
//         }

//         if (
//             pools.earned?.[m.index] &&
//             pools.earned[m.index].available >
//             pools.earned[m.index].taken
//         ) {
//             pools.earned[m.index].taken += 0.5;

//             return `earned_${targetYear}_${String(m.index + 1).padStart(2, "0")}`;
//         }
//     }

//     return `lop_${leaveYear}_${String(leaveMonth + 1).padStart(2, "0")}`;
// };





// export default function VerifyAttendancePage() {
//     const [loading, setLoading] = useState(false);
//     const [discrepancies, setDiscrepancies] = useState<DiscrepancyRow[]>([]);
//     const [staffSummaries, setStaffSummaries] = useState<StaffSummary[]>([]);
//     const [fileUploaded, setFileUploaded] = useState(false);

//     const [summaryStats, setSummaryStats] = useState({
//         totalRows: 0,
//         matchedCount: 0,
//         unauthorizedCreated: 0,
//         invalidCodes: 0,
//     });

//     // ==========================================
//     // CORE POOL BUILDER & ENGINE RUNNER
//     // ==========================================
//     const runReconciliationEngine = async (rawAbsentAndHalfPresentList: any[]) => {
//         // Fetch all base data arrays
//         const [
//             leavesResult,
//             employeesResult,
//             creditsResult
//         ] = await Promise.all([
//             supabase
//                 .schema("leave_management")
//                 .from("leaves")
//                 .select("id, leave_date, status, employee_id, half, allocated_type, frozen")
//                 .in("status", ["approved", "Unauthorized_Leave", "taken"]),

//             supabase
//                 .schema("leave_management")
//                 .from("employees")
//                 .select("id, employee_code, full_name, department, joining_date, is_permanently_daily, daily_wage_until,is_daily_wage_joining_month"), // 🌟 ADDED STATUS COLUMNS

//             supabase
//                 .schema("leave_management")
//                 .from("el_credits")
//                 .select("*")
//         ]);

//         if (leavesResult.error) throw leavesResult.error;
//         if (employeesResult.error) throw employeesResult.error;
//         if (creditsResult.error) throw creditsResult.error;

//         const dbLeaves = leavesResult.data || [];
//         const dbEmployees = employeesResult.data || [];
//         const dbCredits = creditsResult.data || [];


//         // =====================================================
//         // BUILD FAST LOOKUP MAPS
//         // =====================================================

//         const employeeMap: Record<string, any> = {};
//         const employeeIdMap: Record<string, any> = {};

//         const employeeLeavesMap: Record<string, any[]> = {};

//         const totalLeaveMap: Record<string, any[]> = {};

//         const creditMap: Record<string, Record<number, number>> = {};


//         // =====================================================
//         // EMPLOYEE MAP
//         // =====================================================

//         for (const emp of dbEmployees) {

//             employeeMap[String(emp.employee_code).trim()] = emp;

//             employeeIdMap[emp.id] = emp;

//             employeeLeavesMap[emp.id] = [];
//         }


//         // =====================================================
//         // CREDIT MAP
//         // creditMap[employeeId][month]
//         // =====================================================

//         for (const credit of dbCredits) {

//             if (!credit.credit_date) continue;

//             const month = dayjs(credit.credit_date).month();

//             if (!creditMap[credit.employee_id]) {

//                 creditMap[credit.employee_id] = {};
//             }

//             creditMap[credit.employee_id][month] =
//                 (creditMap[credit.employee_id][month] || 0) +
//                 Number(credit.count || 0);
//         }




//         // =====================================================
//         // LEAVE MAPS
//         // =====================================================

//         for (const leave of dbLeaves) {

//             employeeLeavesMap[leave.employee_id].push(leave);

//             const emp = employeeIdMap[leave.employee_id];

//             if (!emp) continue;

//             const mapKey =
//                 `${String(emp.employee_code).trim()}_${dayjs(leave.leave_date).format("YYYY-MM-DD")}`;

//             if (!totalLeaveMap[mapKey]) {

//                 totalLeaveMap[mapKey] = [];
//             }

//             totalLeaveMap[mapKey].push(leave);
//         }


//         // =====================================================
//         // BUILD DYNAMIC POOLS
//         // =====================================================

//         const dynamicPoolCache: Record<string, any> = {};
//         const endOfCalendarBoundary = dayjs().endOf("year");

//         for (const emp of dbEmployees) {
//             if (!emp.joining_date) continue;

//             const joinDate = dayjs(emp.joining_date);
//             const casualPool: any[] = [];
//             const sickPool: any[] = [];

//             // 1. Determine the start of the financial year (April 1st) for the joining date
//             // If joining date is Jan-Mar (e.g. Feb 2026), financial year started April previous year (2025)
//             const joinYear = joinDate.year();
//             const joinMonth = joinDate.month(); // 0-indexed (0 = Jan, 3 = Apr)
//             const fyStartYear = joinMonth < 3 ? joinYear - 1 : joinYear;

//             let loopDate = dayjs(`${fyStartYear}-04-01`).startOf("month");

//             // Start loop from April 1st up to end of calendar year
//             while (
//                 loopDate.isBefore(endOfCalendarBoundary) ||
//                 loopDate.isSame(endOfCalendarBoundary, "month")
//             ) {
//                 const mIdx = loopDate.month();
//                 const year = loopDate.year();

//                 // 2. Block the entire month if it is before the employee's joining month
//                 // Last month that should be blocked
// // -------------------------------------------------------------
// // 1. Block months before the employee joined
// // -------------------------------------------------------------
// const isBeforeJoiningMonth = loopDate.isBefore(joinDate, "month");

// // -------------------------------------------------------------
// // 2. Daily Wage Joining Month
// // -------------------------------------------------------------
// const isDailyWageJoiningMonth =
//     emp.is_daily_wage_joining_month === true ||
//     String(emp.is_daily_wage_joining_month) === "true";

// const dailyWageUntil = emp.daily_wage_until
//     ? dayjs(emp.daily_wage_until).endOf("month")
//     : null;

// const isDailyWageBlocked =
//     isDailyWageJoiningMonth &&
//     dailyWageUntil &&
//     (
//         loopDate.isBefore(dailyWageUntil, "month") ||
//         loopDate.isSame(dailyWageUntil, "month")
//     );

// // -------------------------------------------------------------
// // Final Blocking
// // -------------------------------------------------------------
// const blockedStatus =
//     (isBeforeJoiningMonth || isDailyWageBlocked)
//         ? "BLOCKED"
//         : null;





//                 casualPool.push(
//                     {
//                         year,
//                         monthIndex: mIdx,
//                         half: "1H",
//                         usedDate: blockedStatus
//                     },
//                     {
//                         year,
//                         monthIndex: mIdx,
//                         half: "2H",
//                         usedDate: blockedStatus
//                     }
//                 );

//                 sickPool.push(
//                     {
//                         year,
//                         monthIndex: mIdx,
//                         half: "1H",
//                         usedDate: blockedStatus
//                     },
//                     {
//                         year,
//                         monthIndex: mIdx,
//                         half: "2H",
//                         usedDate: blockedStatus
//                     }
//                 );

//                 loopDate = loopDate.add(1, "month");
//             }

//             const earnedMap: Record<number, { taken: number; available: number }> = {};

//             for (const m of FINANCIAL_MONTHS) {
//                 // const allocationMonth = dayjs().month(m.index);
//                     const allocationMonth = dayjs(`${fyStartYear}-${String(m.index + 1).padStart(2,"0")}-01`);


//                const isDailyWageJoiningMonth =
//     emp.is_daily_wage_joining_month === true ||
//     String(emp.is_daily_wage_joining_month) === "true";

// const dailyWageUntil = emp.daily_wage_until
//     ? dayjs(emp.daily_wage_until).endOf("month")
//     : null;

// if (
//     isDailyWageJoiningMonth &&
//     dailyWageUntil &&
//     (
//         allocationMonth.isBefore(dailyWageUntil, "month") ||
//         allocationMonth.isSame(dailyWageUntil, "month")
//     )
// ) {
//     earnedMap[m.index] = {
//         taken: 0,
//         available: 0
//     };
//     continue;
// } 

//                 earnedMap[m.index] = {
//                     taken: 0,
//                     available: creditMap[emp.id]?.[m.index] || 0
//                 };


//             }



//             const historicalTakenLeaves = (employeeLeavesMap[emp.id] || []).filter(
//                 l => l.status === "approved" || l.status === "Unauthorized_Leave"
//             );

//             for (const leave of historicalTakenLeaves) {
//                 if (!leave.allocated_type) continue;

//                 const parts = leave.allocated_type.split("_");

//                 if (leave.allocated_type.startsWith("casual")) {
//                     const year = Number(parts[2]);
//                     const month = Number(parts[3]) - 1;

//                     const slot = casualPool.find(
//                         s =>
//                             s.year === year &&
//                             s.monthIndex === month &&
//                             s.half === leave.half
//                     );

//                     if (slot) slot.usedDate = leave.leave_date;
//                 } else if (leave.allocated_type.startsWith("sick")) {
//                     const year = Number(parts[2]);
//                     const month = Number(parts[3]) - 1;

//                     const slot = sickPool.find(
//                         s =>
//                             s.year === year &&
//                             s.monthIndex === month &&
//                             s.half === leave.half
//                     );

//                     if (slot) slot.usedDate = leave.leave_date;
//                 } else if (leave.allocated_type.startsWith("earned")) {
//                     const month = Number(parts[2]) - 1;

//                     if (earnedMap[month]) {
//                         earnedMap[month].taken += 0.5;
//                     }
//                 }
//             }

//             dynamicPoolCache[emp.employee_code] = {
//                 casual: casualPool,
//                 sick: sickPool,
//                 earned: earnedMap
//             };

//         }






// const uploadedMonth = rawAbsentAndHalfPresentList.length
//     ? dayjs(rawAbsentAndHalfPresentList[0].leave_date).month()
//     : dayjs().month();

// const uploadedYear = rawAbsentAndHalfPresentList.length
//     ? dayjs(rawAbsentAndHalfPresentList[0].leave_date).year()
//     : dayjs().year();

// console.log("========== UNUSED CL / SL SLOTS ==========");

// const unusedSlots: any[] = [];

// Object.entries(dynamicPoolCache).forEach(([empCode, pools]: any) => {

//     const emp = dbEmployees.find(
//         e => String(e.employee_code).trim() === String(empCode).trim()
//     );

//     ["casual", "sick"].forEach(type => {

//         pools[type]
//             .filter((slot: LeaveSlot) => {

//                 const slotFinancialOrder =
//                     slot.monthIndex >= 3
//                         ? slot.monthIndex - 3
//                         : slot.monthIndex + 9;

//                 const uploadedFinancialOrder =
//                     uploadedMonth >= 3
//                         ? uploadedMonth - 3
//                         : uploadedMonth + 9;

//                 return (
//                     slot.usedDate === null &&
//                     slot.year === uploadedYear &&
//                     slotFinancialOrder <= uploadedFinancialOrder
//                 );

//             })
//             .forEach((slot: LeaveSlot) => {

//                 unusedSlots.push({
//                     Employee: emp?.full_name ?? "",
//                     EmployeeCode: emp?.employee_code ?? "",
//                     LeaveType: type.toUpperCase(),
//                     Month: FINANCIAL_MONTHS.find(
//                         m => m.index === slot.monthIndex
//                     )?.name,
//                     Year: slot.year,
//                     Half: slot.half
//                 });

//             });

//     });

// });

// // Sort nicely before printing
// unusedSlots.sort((a, b) =>
//     a.Employee.localeCompare(b.Employee) ||
//     a.LeaveType.localeCompare(b.LeaveType) ||
//     FINANCIAL_MONTHS.findIndex(m => m.name === a.Month) -
//     FINANCIAL_MONTHS.findIndex(m => m.name === b.Month) ||
//     a.Half.localeCompare(b.Half)
// );

// // Only ONE table
// console.table(unusedSlots);

// console.log("Total Unused Slots:", unusedSlots.length);
// console.log("==========================================");


//         const leavesToUpdateWithAllocation: Array<{
//             id: string;
//             allocated_type: string | null;
//         }> = [];
//         const unauthorizedLeavesToInsert: any[] = [];
//         const finalRows: DiscrepancyRow[] = [];
//         const staffLeaveCounter: Record<string, { name: string; count: number }> = {};

//         let matchedCounter = 0;
//         let unauthorizedCounter = 0;
//         let invalidCodeCounter = 0;

//         const fullDayLeaves = rawAbsentAndHalfPresentList.filter(item => {
//             const status = item.excel_status.toLowerCase();
//             return !status.includes("½present") && !status.includes("1/2");
//         });
//         const halfDayLeaves = rawAbsentAndHalfPresentList.filter(item => {
//             const status = item.excel_status.toLowerCase();
//             return status.includes("½present") || status.includes("1/2");
//         });
//         const orderedLeaves = [...fullDayLeaves, ...halfDayLeaves];

//         orderedLeaves.forEach((item, index) => {
//             if (!item.employee_code || !item.leave_date) return;

//             const empCode = String(item.employee_code).trim();
//             const employee = employeeMap[empCode] || employeeMap[empCode.replace(/^0+/, "")];
//             const pools = dynamicPoolCache[empCode];

//             const isFullDayRow = !item.excel_status.toLowerCase().includes("½") && !item.excel_status.includes("1/2");
//             const incrementalWeight = isFullDayRow ? 1.0 : 0.5;

//             if (!staffLeaveCounter[empCode]) {
//                 staffLeaveCounter[empCode] = { name: employee?.full_name || "⚠️ UNKNOWN EMPLOYEE", count: 0 };
//             }
//             staffLeaveCounter[empCode].count += incrementalWeight;

//             if (!employee || !pools) {
//                 invalidCodeCounter++;
//                 finalRows.push({
//                     key: `err-${index}`,
//                     leave_id: "N/A",
//                     employee_code: empCode,
//                     full_name: "⚠️ UNKNOWN EMPLOYEE (Not in DB)",
//                     leave_date: item.leave_date,
//                     excel_status: item.excel_status,
//                     db_status: "Rejected / Skipped",
//                     allocated_type: "NONE",
//                     is_match: false,
//                     issue_type: "INVALID_EMP_CODE",
//                 });
//                 return;
//             }

//             const dbMatches = totalLeaveMap[`${empCode}_${item.leave_date}`] || [];
//             const leaveDay = dayjs(item.leave_date);
//             const joiningDate = dayjs(employee.joining_date);

//             let matchFound = false;
//             let calculatedAllocationsForThisRow: (string | null)[] = [];


//             const processSlotAllocation = (targetHalf: "1H" | "2H") => {
//                 const record = dbMatches.find(m => m.half === targetHalf);
//                 const joiningDate = dayjs(employee.joining_date);

//                 // --------------------------------------------------
//                 // Mid-Month Joiner Flag
//                 // Checks if staff joined after the 1st AND has the daily wage flag enabled
//                 // --------------------------------------------------
// const dailyWageUntil = employee.daily_wage_until
//     ? dayjs(employee.daily_wage_until).endOf("month")
//     : null;

// const isMidMonthJoiningMonth =
//     (employee.is_daily_wage_joining_month === true ||
//      String(employee.is_daily_wage_joining_month) === "true")
//     &&
//     dailyWageUntil &&
//     (
//         leaveDay.isBefore(dailyWageUntil, "day") ||
//         leaveDay.isSame(dailyWageUntil, "day")
//     );

//                 // --------------------------------------------------
//                 // 1. Already approved with allocation
//                 // --------------------------------------------------
//                 if (
//                     record &&
//                     record.status === "approved" &&
//                     record.allocated_type
//                 ) {
//                     matchFound = true;
//                     calculatedAllocationsForThisRow.push(record.allocated_type);
//                     return;
//                 }

//                 // --------------------------------------------------
//                 // 2. Approved but allocation missing
//                 // --------------------------------------------------
//                 if (
//                     record &&
//                     record.status === "approved" &&
//                     !record.allocated_type
//                 ) {
//                     // If mid-month joiner with daily wage flag, set to "LOP". 
//                     // Otherwise use standard leave allocation (CL/EL/SL/LOP).
//                     const targetAllocatedType = isMidMonthJoiningMonth
//                         ? "LOP"
//                         : decideLeaveType(
//                             pools,
//                             leaveDay,
//                             employee,
//                             dbLeaves.filter(l => l.employee_id === employee.id),
//                             targetHalf
//                         );

//                     if (!targetAllocatedType) return;

//                     record.allocated_type = targetAllocatedType;

//                     leavesToUpdateWithAllocation.push({
//                         id: record.id,
//                         allocated_type: targetAllocatedType
//                     });

//                     calculatedAllocationsForThisRow.push(targetAllocatedType);
//                     matchFound = true;
//                     return;
//                 }

//                 // --------------------------------------------------
//                 // 3. Auto-Allocation for Unauthorized / Biometric Absences
//                 // --------------------------------------------------
//                 const targetAllocatedType = isMidMonthJoiningMonth
//                     ? "LOP"
//                     : decideLeaveType(
//                         pools,
//                         leaveDay,
//                         employee,
//                         dbLeaves.filter(l => l.employee_id === employee.id),
//                         targetHalf
//                     );

//                 // Existing Unauthorized Leave record in DB
//                 if (
//                     record &&
//                     record.status === "Unauthorized_Leave"
//                 ) {
//                     if (targetAllocatedType !== null) {
//                         record.allocated_type = targetAllocatedType;
//                     }

//                     leavesToUpdateWithAllocation.push({
//                         id: record.id,
//                         allocated_type: targetAllocatedType
//                     });
//                 }
//                 // Create new Unauthorized Leave
//                 else {
//                     if (!targetAllocatedType) return;

//                     unauthorizedLeavesToInsert.push({
//                         employee_id: employee.id,
//                         employee_name: employee.full_name,
//                         department: employee.department,
//                         leave_date: item.leave_date,
//                         half: targetHalf,
//                         type: "Leave",
//                         allocated_type: targetAllocatedType,
//                         reason: isMidMonthJoiningMonth
//                             ? "Auto-created: Mid-month joiner (Daily Wage / LOP)"
//                             : "Auto-created from biometric",
//                         status: "Unauthorized_Leave",
//                         frozen: false
//                     });

//                     dbLeaves.push({
//                         id: `temp_${employee.id}_${item.leave_date}_${targetHalf}`,
//                         employee_id: employee.id,
//                         leave_date: item.leave_date,
//                         half: targetHalf,
//                         allocated_type: targetAllocatedType,
//                         status: "Unauthorized_Leave",
//                         frozen: false
//                     });
//                 }

//                 calculatedAllocationsForThisRow.push(targetAllocatedType);
//             };




//             if (isFullDayRow) {
//                 processSlotAllocation("1H");
//                 processSlotAllocation("2H");
//             } else {
//                 // 🌟 CHANGED: Explicit targeting structure to capture precise reallocation strings
//                 const isFirstHalf = item.excel_status.includes("1H") || (!item.excel_status.includes("2H") && item.excel_status.includes("1/2"));
//                 const target = isFirstHalf ? "1H" : "2H";
//                 processSlotAllocation(target);
//             }

//             if (matchFound) matchedCounter++;
//             else unauthorizedCounter++;

//             if (!employee || !pools) {
//                 finalRows.push({
//                     key: index.toString(),
//                     leave_id: "",
//                     employee_code: item.employee_code,
//                     full_name: "Employee not found",
//                     leave_date: item.leave_date,
//                     excel_status: item.excel_status,
//                     db_status: "Employee code missing",
//                     allocated_type: "",
//                     is_match: false,
//                     issue_type: "INVALID_EMP_CODE",
//                 });
//             }
//         });

//         // Submit updates/insertions to DB
//         if (leavesToUpdateWithAllocation.length > 0) {
//             for (const item of leavesToUpdateWithAllocation) {
//                 await supabase.schema("leave_management").from("leaves")
//                     .update({
//                         allocated_type: item.allocated_type,
//                         allocation_source_year: null,
//                         allocation_source_month: null,
//                         allocation_source_type: null
//                     })
//                     .eq("id", item.id)
//                     .eq("frozen", false);
//             }
//         }

//         if (unauthorizedLeavesToInsert.length > 0) {
//             const { error: insertError } = await supabase.schema("leave_management")
//                 .from("leaves").insert(unauthorizedLeavesToInsert);
//             if (insertError) throw insertError;
//         }

//         const summariesList: StaffSummary[] = Object.keys(staffLeaveCounter).map(code => ({
//             employee_code: code,
//             full_name: staffLeaveCounter[code].name,
//             total_leaves: staffLeaveCounter[code].count,
//         }));

//         setStaffSummaries(summariesList);
//         setSummaryStats({
//             totalRows: orderedLeaves.length,
//             matchedCount: matchedCounter,
//             unauthorizedCreated: unauthorizedCounter,
//             invalidCodes: invalidCodeCounter,
//         });
//         setDiscrepancies(finalRows);
//         setFileUploaded(true);
//     };

//     // ==========================================
//     // ACTION HANDLER: EXCEL FILE UPLOAD
//     // ==========================================
//     const handleFileUpload = (file: RcFile): boolean => {
//         setLoading(true);
//         setDiscrepancies([]);
//         setStaffSummaries([]);
//         setFileUploaded(false);

//         const reader = new FileReader();
//         reader.onload = async (e) => {
//             try {
//                 const data = e.target?.result;
//                 // 🌟 IMPROVED: Using ArrayBuffer instead of binary string for better encoding support
//                 const workbook = XLSX.read(data, { type: "array", cellDates: true });
//                 const sheetName = workbook.SheetNames[0];
//                 const worksheet = workbook.Sheets[sheetName];
//                 const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

//                 const { data: dbEmployees, error: dbError } = await supabase
//                     .schema("leave_management")
//                     .from("employees")
//                     .select("employee_code, is_permanently_daily, daily_wage_until, is_daily_wage_joining_month")
//                     .eq("role", "staff");

//                 if (dbError) throw new Error(`Could not fetch employee configurations: ${dbError.message}`);
//                 // 👆 --------------------------------- 👆

//                 let currentEmpCode = "";
//                 const rawAbsentAndHalfPresentList: any[] = [];

//                 rawRows.forEach((row: any[]) => {
//                     if (!row || row.length === 0) return;

//                     // Match employee code row header
//                     const rowText = row.join(" ");
//                     if (rowText.includes("Emp Code:") || rowText.includes("Employee Code:")) {
//                         const empCodeIndex = row.findIndex(
//                             (cell) => cell && (String(cell).includes("Emp Code:") || String(cell).includes("Employee Code:"))
//                         );
//                         if (empCodeIndex !== -1 && row[empCodeIndex + 1]) {
//                             currentEmpCode = String(row[empCodeIndex + 1]).trim();
//                         }
//                         return;
//                     }

//                     // Locate date column
//                     let dateStr = "";
//                     for (const cell of row) {
//                         if (!cell) continue;

//                         if (cell instanceof Date) {
//                             dateStr = dayjs(cell).format("DD-MMM-YYYY");
//                             break;
//                         }

//                         const value = String(cell).trim();
//                         // 🌟 IMPROVED: Handles both single/double digit days (e.g., 1-Jan-2026 vs 01-Jan-2026)
//                         if (/^\d{1,2}[-\/][A-Za-z]{3}[-\/]\d{4}$/.test(value)) {
//                             dateStr = value;
//                             break;
//                         }
//                     }

//                     const isDateRow = Boolean(dateStr) && dayjs(dateStr).isValid();

//                     if (isDateRow && currentEmpCode) {
//                         const standardizedDate = dayjs(dateStr).format("YYYY-MM-DD");

//                         const empRecord = dbEmployees?.find(
//                             (emp) => String(emp.employee_code).trim() === currentEmpCode
//                         );

//                         if (empRecord) {
//                             if (empRecord.is_permanently_daily) return;


//                         }
//                         let statusStr = "";

//                         // 🌟 IMPROVED: Dynamic status detection
//                         for (let i = 2; i < row.length; i++) {
//                             const cellVal = row[i] ? String(row[i]).trim() : "";
//                             if (!cellVal) continue;

//                             const lower = cellVal.toLowerCase();
//                             if (
//                                 lower.includes("absent") ||
//                                 lower.includes("present") ||
//                                 lower.includes("weeklyoff") ||
//                                 lower.includes("no outpunch") ||
//                                 lower.includes("1/2") ||
//                                 lower.includes("½")
//                             ) {
//                                 statusStr = cellVal;
//                                 // Keep going if we hit standard 'present' to see if a more specific flag (like ½present) exists in later cells
//                                 if (lower !== "present") {
//                                     break;
//                                 }
//                             }
//                         }

//                         // const standardizedDate = dayjs(dateStr).format("YYYY-MM-DD");
//                         const lowerStatus = statusStr.toLowerCase();

//                         // Filter relevant non-full presence statuses
//                         if (
//                             lowerStatus.includes("absent") ||
//                             lowerStatus.includes("½present") ||
//                             lowerStatus.includes("half") ||
//                             lowerStatus.includes("1/2") ||
//                             lowerStatus.includes("no outpunch")
//                         ) {
//                             rawAbsentAndHalfPresentList.push({
//                                 employee_code: String(currentEmpCode).trim(),
//                                 leave_date: standardizedDate,
//                                 excel_status: statusStr,
//                             });
//                         }
//                     }
//                 });

//                 await runReconciliationEngine(rawAbsentAndHalfPresentList);
//                 message.success("Reconciliation successfully synchronized!");

//             } catch (err: any) {
//                 console.error(err);
//                 message.error(err.message || "An error occurred during reconciliation");
//             } finally {
//                 setLoading(false);
//             }
//         };

//         reader.readAsArrayBuffer(file);
//         return false;
//     };


//     // =============================================
//     // FREEZE BUTTON
//     // =============================================



//     const handleFreezeAllocation = async () => {
//         try {
//             setLoading(true);

//             // 1. Freeze all leave records
//             const { data, error } = await supabase
//                 .schema("leave_management")
//                 .from("leaves")
//                 .update({
//                     frozen: true,
//                     frozen_at: new Date().toISOString(),
//                 })
//                 .eq("frozen", false)
//                 .select();

//             if (error) throw error;

//             // 2. Freeze all employee joining dates
//             const { error: employeeFreezeError } = await supabase
//                 .schema("leave_management")
//                 .from("employees")
//                 .update({
//                     joining_date_frozen: true,
//                     joining_date_frozen_at: new Date().toISOString(),
//                 })
//                 .eq("joining_date_frozen", false);

//             if (employeeFreezeError) throw employeeFreezeError;

//             message.success(
//                 `${data?.length ?? 0} leave records and all employee joining dates frozen successfully 🔒`
//             );

//         } catch (err: any) {
//             console.error(err);
//             message.error(err.message || "Freeze failed");
//         } finally {
//             setLoading(false);
//         }
//     };

//     // ==========================================
//     // ACTION HANDLER: RUN REALLOCATION ENGINE
//     // ==========================================
//     const handleReallocation = async () => {
//         setLoading(true);
//         try {
//             // 1. Wipe old allocations
//             const { error: clearError } = await supabase
//                 .schema("leave_management")
//                 .from("leaves")
//                 .update({
//                     allocated_type: null,
//                     allocation_source_year: null,
//                     allocation_source_month: null,
//                     allocation_source_type: null
//                 })
//                 .eq("status", "Unauthorized_Leave")
//                 .eq("frozen", false);

//             if (clearError) throw clearError;

//             // 2. Fetch unauthorized leaves
//             const { data: leaves, error: fetchError } = await supabase
//                 .schema("leave_management")
//                 .from("leaves")
//                 .select("id, leave_date, half, status, employee_id")
//                 .eq("status", "Unauthorized_Leave");
//             if (fetchError) throw fetchError;

//             if (!leaves || leaves.length === 0) {
//                 message.info("No auto-generated biometric leaves found to reallocate.");
//                 return;
//             }

//             // 3. Fetch employees separately
//             const { data: employees, error: empError } = await supabase
//                 .schema("leave_management")
//                 .from("employees")
//                 .select("id, full_name, employee_code, joining_date, is_permanently_daily, daily_wage_until,is_daily_wage_joining_month")
//             if (empError) throw empError;

//             const employeeMap = Object.fromEntries(
//                 employees.map(e => [e.id, e.employee_code])
//             );

//             // 4. Map input for engine
//             const mappedInputList = leaves
//                 .sort((a, b) => dayjs(a.leave_date).valueOf() - dayjs(b.leave_date).valueOf())
//                 .map(rec => ({
//                     employee_code: employeeMap[rec.employee_id] || String(rec.employee_id),
//                     leave_date: dayjs(rec.leave_date).format("YYYY-MM-DD"),
//                     excel_status:
//                         rec.half === "Full" || !rec.half
//                             ? "Absent"
//                             : rec.half === "1H"
//                                 ? "½Present (1H)"
//                                 : "½Present (2H)",
//                 }));
//             // 5. Run engine
//             await runReconciliationEngine(mappedInputList);



//             message.success("Leave bucket reallocation successfully recalculated!");
//         } catch (err: any) {
//             console.error(err);
//             message.error(err.message || "Error running bucket reallocation mapping loop.");
//         } finally {
//             setLoading(false);
//         }
//     };


//     const columns = [
//         {
//             title: "Emp Code",
//             dataIndex: "employee_code",
//             render: (code: string, record: DiscrepancyRow) => {
//                 if (record.issue_type === "INVALID_EMP_CODE") {
//                     return <span style={{ color: "#ff4d4f", fontWeight: "bold" }}>{code} ⚠️</span>;
//                 }
//                 return code;
//             }
//         },
//         { title: "Employee Name", dataIndex: "full_name" },
//         { title: "Leave Date", dataIndex: "leave_date", render: (d: string) => dayjs(d).format("DD-MM-YYYY") },
//         { title: "Excel Status", dataIndex: "excel_status", render: (txt: string) => (<Tag color={txt.toLowerCase().includes("absent") ? "error" : "warning"}>{txt}</Tag>) },
//         {
//             title: "System Result Status", dataIndex: "db_status", render: (status: string, record: DiscrepancyRow) => {
//                 let color = record.issue_type === "INVALID_EMP_CODE" ? "magenta" : "red";
//                 return <Tag color={color}>{status}</Tag>;
//             }
//         },
//         { title: "Allocated Bucket", dataIndex: "allocated_type", render: (type: string) => (<span style={{ fontFamily: "monospace", fontWeight: "bold", color: "#555" }}>{type ? type.toUpperCase() : "UNASSIGNED"}</span>) },
//     ];

//     const issueRowsOnly = discrepancies.filter(row => row.issue_type !== "MATCHED");

//     return (
//         <div style={{ padding: 20, maxWidth: 1200, margin: "0 auto" }}>
//             <Card title={<Title level={3} style={{ margin: 0 }}>HR Panel Attendance Reconciliation</Title>}>
//                 <Space orientation="vertical" style={{ width: "100%" }} size="large">
//                     <Alert title="Automatic Exception Identification Enabled" description="Uploading biometric documents identifies discrepancies and records auto-allocated unauthorized leave buckets dynamically into the system logs." type="info" showIcon />

//                     {/* Button Layout Row Component */}
//                     <Space size="middle">
//                         <Upload beforeUpload={handleFileUpload} showUploadList={false} accept=".xls,.xlsx">
//                             <Button icon={<UploadOutlined />} loading={loading} type="primary">
//                                 Choose Attendance Report File
//                             </Button>
//                         </Upload>

//                         <Button icon={<SyncOutlined />} loading={loading} onClick={handleReallocation} type="default" style={{ borderColor: "#d9d9d9" }}>
//                             Reallocate Leave Buckets
//                         </Button>
//                         <Button
//                             type="primary"
//                             danger
//                             onClick={handleFreezeAllocation}
//                         >
//                             🔒 Freeze Leave Allocation
//                         </Button>
//                     </Space>

//                     {fileUploaded && (
//                         <>
//                             {/* Upload Brief Summary Stats */}
//                             <div style={{ backgroundColor: "#fafafa", padding: "20px", borderRadius: "8px", border: "1px solid #f0f0f0" }}>
//                                 <Title level={4} style={{ marginTop: 0, marginBottom: 16 }}><InfoCircleOutlined /> Upload Summary Metrics</Title>
//                                 <Row gutter={16}>
//                                     <Col span={6}>
//                                         <Statistic title="Total Leave Rows Processed" value={summaryStats.totalRows} />
//                                     </Col>
//                                     <Col span={6}>
//                                         <Statistic title="Auto-Resolved Pre-Approved" value={summaryStats.matchedCount} styles={{ content: { color: "#3f8600" } }} />
//                                     </Col>
//                                     <Col span={6}>
//                                         <Statistic title="Total Discrepancies Flagged" value={issueRowsOnly.length} styles={{ content: { color: "#cf1322", fontWeight: "bold" } }} />
//                                     </Col>
//                                     <Col span={6}>
//                                         <Statistic title="System Code Errors" value={summaryStats.invalidCodes} styles={{ content: { color: "#722ed1" } }} />
//                                     </Col>
//                                 </Row>
//                             </div>

//                             {/* Single Line Per Staff Statement Sheet Summary */}
//                             <Card title={<span style={{ fontWeight: "600" }}><UserOutlined /> Staff Consolidated Overview Statements</span>} size="small" style={{ borderColor: "#d9d9d9" }}>
//                                 <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px' }}>
//                                     {staffSummaries.map((staff) => (
//                                         <div key={staff.employee_code} style={{
//                                             display: 'flex',
//                                             alignItems: 'center',
//                                             padding: "6px 0",
//                                             borderBottom: '1px solid #f0f0f0'
//                                         }}>
//                                             <Text strong style={{ width: "80px" }}>{staff.employee_code}</Text>
//                                             <Text style={{ width: "200px" }}>{staff.full_name}</Text>
//                                             <div style={{ flex: 1 }}>
//                                                 <Text type="secondary">Total Sheet Leave Counted: </Text>
//                                                 <Tag color="blue" style={{ fontWeight: "bold" }}>{staff.total_leaves} Day(s)</Tag>
//                                             </div>
//                                         </div>
//                                     ))}
//                                 </div>
//                             </Card>

//                             {/* Discrepancies Table Log */}
//                             <Title level={4} style={{ marginBottom: 8, marginTop: 12 }}><AlertOutlined style={{ color: "#cf1322" }} /> System Discrepancies & Flagged Action Items ({issueRowsOnly.length})</Title>
//                             <Table
//                                 dataSource={issueRowsOnly}
//                                 columns={columns}
//                                 loading={loading}
//                                 pagination={{ pageSize: 10 }}
//                                 locale={{ emptyText: "No discrepancies or unauthorized leaves discovered in this statement file!" }}
//                             />
//                         </>
//                     )}
//                 </Space>
//             </Card>
//         </div>
//     );
// }






















// ////////working code perfectly on 20-08-2026//////




// "use client";

// import { useState } from "react";
// import {
//     Upload,
//     Button,
//     Table,
//     Card,
//     Tag,
//     message,
//     Space,
//     Typography,
//     Alert,
//     Statistic,
//     Row,
//     Col,
//     List,
// } from "antd";
// import {
//     UploadOutlined,
//     AlertOutlined,
//     UserDeleteOutlined,
//     InfoCircleOutlined,
//     UserOutlined,
//     SyncOutlined,
// } from "@ant-design/icons";
// import { supabase } from "@/lib/supabase";
// import * as XLSX from "xlsx";
// import dayjs from "dayjs";
// import type { RcFile } from "antd/es/upload/interface";

// const { Title, Text } = Typography;

// const FINANCIAL_MONTHS = [
//     { name: "APR", index: 3 }, { name: "MAY", index: 4 }, { name: "JUN", index: 5 },
//     { name: "JUL", index: 6 }, { name: "AUG", index: 7 }, { name: "SEP", index: 8 },
//     { name: "OCT", index: 9 }, { name: "NOV", index: 10 }, { name: "DEC", index: 11 },
//     { name: "JAN", index: 0 }, { name: "FEB", index: 1 }, { name: "MAR", index: 2 },
// ];

// interface DiscrepancyRow {
//     key: string;
//     employee_code: string;
//     full_name: string;
//     leave_date: string;
//     leave_id: string;
//     excel_status: string;
//     db_status: string;
//     allocated_type: string;
//     is_match: boolean;
//     issue_type: "MATCHED" | "UNAUTHORIZED_CREATED" | "INVALID_EMP_CODE";
// }

// interface StaffSummary {
//     employee_code: string;
//     full_name: string;
//     total_leaves: number;
// }

// interface LeaveSlot {
//     year: number;
//     monthIndex: number;
//     half: "1H" | "2H";
//     usedDate: string | null;
// }

// // Helper to determine if financial month A comes before or is equal to financial month B (Apr -> Mar cycle)
// const isFinancialMonthBeforeOrSame = (checkMonthIdx: number, leaveMonthIdx: number): boolean => {
//     const getFinancialOrder = (m: number) => (m >= 3 ? m - 3 : m + 9);
//     return getFinancialOrder(checkMonthIdx) <= getFinancialOrder(leaveMonthIdx);
// };





// const isHalfDayAttendance = (status: string): boolean => {
//     const value = String(status || "").toLowerCase();

//     return (
//         value.includes("½") ||
//         value.includes("1/2") ||
//         value.includes("half")
//     );
// };

// const getAttendanceHalf = (
//     status: string
// ): "1H" | "2H" => {

//     const value = String(status || "").toLowerCase();

//     if (
//         /\b2h\b/.test(value) ||
//         value.includes("second half") ||
//         value.includes("2nd half")
//     ) {
//         return "2H";
//     }

//     // Default for half-day statuses without a specified half.
//     return "1H";
// };




// const decideLeaveType = (
//     pools: any,
//     leaveDay: dayjs.Dayjs,
//     employee: any,
//     allLeaves: any[],
//     currentHalf: "1H" | "2H"
// ): string => {

//     const leaveMonth = leaveDay.month();
//     const leaveYear = leaveDay.year();
//     const leaveDateStr = leaveDay.format("YYYY-MM-DD");

//     const joiningDate = employee.joining_date
//         ? dayjs(employee.joining_date)
//         : dayjs(0);

//     const isDailyWageJoiningMonth =
//         employee.is_daily_wage_joining_month === true ||
//         String(employee.is_daily_wage_joining_month) === "true";

//     if (leaveDay.isBefore(joiningDate, "day")) {
//         return `lop_${leaveYear}_${String(leaveMonth + 1).padStart(2, "0")}`;
//     }

//     const dailyWageUntil = employee.daily_wage_until
//         ? dayjs(employee.daily_wage_until).endOf("month")
//         : null;

//     if (
//         isDailyWageJoiningMonth &&
//         dailyWageUntil &&
//         !leaveDay.isAfter(dailyWageUntil, "day")
//     ) {
//         return "";
//     }

//     const findAndConsumeSlot = (
//         pool: any[],
//         targetMonthIndex: number,
//         targetYear: number,
//         half: string
//     ) => {
//         return pool?.find((s: any) =>
//             !s.usedDate &&
//             s.monthIndex === targetMonthIndex &&
//             Number(s.year) === targetYear &&
//             s.half === half
//         );
//     };


//     // =====================================================
//     // CASUAL + SICK
//     // PRIORITY: OLDEST ALLOCATION MONTH ACROSS BOTH TYPES
//     // APRIL -> MAY -> JUNE -> JULY -> AUGUST -> ...
//     // =====================================================

//     for (const m of FINANCIAL_MONTHS) {

//         if (!isFinancialMonthBeforeOrSame(m.index, leaveMonth)) {
//             continue;
//         }

//         const targetYear =
//             m.index < 3 && leaveMonth >= 3
//                 ? leaveYear + 1
//                 : m.index >= 3 && leaveMonth < 3
//                     ? leaveYear - 1
//                     : leaveYear;

//         // -------------------------------------------------
//         // 1. CHECK CASUAL FOR THIS MONTH
//         // -------------------------------------------------

//         const casualSlot = findAndConsumeSlot(
//             pools.casual,
//             m.index,
//             targetYear,
//             currentHalf
//         );

//         if (casualSlot) {
//             casualSlot.usedDate = leaveDateStr;

//             return `casual_allocated_${targetYear}_${String(
//                 m.index + 1
//             ).padStart(2, "0")}`;
//         }

//         // -------------------------------------------------
//         // 2. CHECK SICK FOR THE SAME MONTH
//         // -------------------------------------------------

//         const sickSlot = findAndConsumeSlot(
//             pools.sick,
//             m.index,
//             targetYear,
//             currentHalf
//         );

//         if (sickSlot) {
//             sickSlot.usedDate = leaveDateStr;

//             return `sick_allocated_${targetYear}_${String(
//                 m.index + 1
//             ).padStart(2, "0")}`;
//         }
//     }

//     // =====================================================
//     // EARNED LEAVE
//     // Keep the existing earned pool structure.
//     // =====================================================

//     for (const m of FINANCIAL_MONTHS) {

//         if (!isFinancialMonthBeforeOrSame(m.index, leaveMonth)) {
//             continue;
//         }

//         const targetYear =
//             m.index < 3 && leaveMonth >= 3
//                 ? leaveYear + 1
//                 : m.index >= 3 && leaveMonth < 3
//                     ? leaveYear - 1
//                     : leaveYear;

//         const monthStartDate = dayjs(
//             `${targetYear}-${String(m.index + 1).padStart(2, "0")}-01`
//         );

//         if (monthStartDate.endOf("month").isBefore(joiningDate, "day")) {
//             continue;
//         }

//         if (
//             pools.earned?.[m.index] &&
//             pools.earned[m.index].available -
//             pools.earned[m.index].taken >= 0.5
//         ) {
//             pools.earned[m.index].taken += 0.5;

//             return `earned_${targetYear}_${String(
//                 m.index + 1
//             ).padStart(2, "0")}`;
//         }
//     }

//     // =====================================================
//     // LOP
//     // =====================================================

//     return `lop_${leaveYear}_${String(
//         leaveMonth + 1
//     ).padStart(2, "0")}`;
// };






// export default function VerifyAttendancePage() {
//     const [loading, setLoading] = useState(false);
//     const [discrepancies, setDiscrepancies] = useState<DiscrepancyRow[]>([]);
//     const [staffSummaries, setStaffSummaries] = useState<StaffSummary[]>([]);
//     const [fileUploaded, setFileUploaded] = useState(false);

//     const [summaryStats, setSummaryStats] = useState({
//         totalRows: 0,
//         matchedCount: 0,
//         unauthorizedCreated: 0,
//         invalidCodes: 0,
//     });

//     // ==========================================
//     // CORE POOL BUILDER & ENGINE RUNNER
//     // ==========================================
//     const runReconciliationEngine = async (rawAbsentAndHalfPresentList: any[]) => {
//         // Fetch all base data arrays
//         const [
//             leavesResult,
//             employeesResult,
//             creditsResult
//         ] = await Promise.all([
//             supabase
//                 .schema("leave_management")
//                 .from("leaves")
//                 .select("id, leave_date, status, employee_id, half, allocated_type, frozen")
//                 .in("status", ["approved", "Unauthorized_Leave", "taken"]),

//             supabase
//                 .schema("leave_management")
//                 .from("employees")
//                 .select("id, employee_code, full_name, department, joining_date, is_permanently_daily, daily_wage_until,is_daily_wage_joining_month"), // 🌟 ADDED STATUS COLUMNS

//             supabase
//                 .schema("leave_management")
//                 .from("el_credits")
//                 .select("*")
//         ]);

//         if (leavesResult.error) throw leavesResult.error;
//         if (employeesResult.error) throw employeesResult.error;
//         if (creditsResult.error) throw creditsResult.error;

//         const dbLeaves = leavesResult.data || [];
//         const dbEmployees = employeesResult.data || [];
//         const dbCredits = creditsResult.data || [];


//         // =====================================================
//         // BUILD FAST LOOKUP MAPS
//         // =====================================================

//         const employeeMap: Record<string, any> = {};
//         const employeeIdMap: Record<string, any> = {};

//         const employeeLeavesMap: Record<string, any[]> = {};

//         const totalLeaveMap: Record<string, any[]> = {};

//         const creditMap: Record<string, Record<number, number>> = {};


//         // =====================================================
//         // EMPLOYEE MAP
//         // =====================================================

//         for (const emp of dbEmployees) {

//             employeeMap[String(emp.employee_code).trim()] = emp;

//             employeeIdMap[emp.id] = emp;

//             employeeLeavesMap[emp.id] = [];
//         }


//         // =====================================================
//         // CREDIT MAP
//         // creditMap[employeeId][month]
//         // =====================================================

//         for (const credit of dbCredits) {

//             if (!credit.credit_date) continue;

//             const month = dayjs(credit.credit_date).month();

//             if (!creditMap[credit.employee_id]) {

//                 creditMap[credit.employee_id] = {};
//             }

//             creditMap[credit.employee_id][month] =
//                 (creditMap[credit.employee_id][month] || 0) +
//                 Number(credit.count || 0);
//         }




//         // =====================================================
//         // LEAVE MAPS
//         // =====================================================

//         for (const leave of dbLeaves) {

//             employeeLeavesMap[leave.employee_id].push(leave);

//             const emp = employeeIdMap[leave.employee_id];

//             if (!emp) continue;

//             const mapKey =
//                 `${String(emp.employee_code).trim()}_${dayjs(leave.leave_date).format("YYYY-MM-DD")}`;

//             if (!totalLeaveMap[mapKey]) {

//                 totalLeaveMap[mapKey] = [];
//             }

//             totalLeaveMap[mapKey].push(leave);
//         }


//         // =====================================================
//         // BUILD DYNAMIC POOLS
//         // =====================================================

//         const dynamicPoolCache: Record<string, any> = {};
//         const endOfCalendarBoundary = dayjs().endOf("year");

//         for (const emp of dbEmployees) {
//             if (!emp.joining_date) continue;

//             const joinDate = dayjs(emp.joining_date);
//             const casualPool: any[] = [];
//             const sickPool: any[] = [];

//             // 1. Determine the start of the financial year (April 1st) for the joining date
//             // If joining date is Jan-Mar (e.g. Feb 2026), financial year started April previous year (2025)
//             const joinYear = joinDate.year();
//             const joinMonth = joinDate.month(); // 0-indexed (0 = Jan, 3 = Apr)
//             const fyStartYear = joinMonth < 3 ? joinYear - 1 : joinYear;

//             let loopDate = dayjs(`${fyStartYear}-04-01`).startOf("month");

//             // Start loop from April 1st up to end of calendar year
//             while (
//                 loopDate.isBefore(endOfCalendarBoundary) ||
//                 loopDate.isSame(endOfCalendarBoundary, "month")
//             ) {
//                 const mIdx = loopDate.month();
//                 const year = loopDate.year();

//                 // 2. Block the entire month if it is before the employee's joining month
//                 // Last month that should be blocked
//                 // -------------------------------------------------------------
//                 // 1. Block months before the employee joined
//                 // -------------------------------------------------------------
//                 const isBeforeJoiningMonth = loopDate.isBefore(joinDate, "month");

//                 // -------------------------------------------------------------
//                 // 2. Daily Wage Joining Month
//                 // -------------------------------------------------------------
//                 const isDailyWageJoiningMonth =
//                     emp.is_daily_wage_joining_month === true ||
//                     String(emp.is_daily_wage_joining_month) === "true";

//                 const dailyWageUntil = emp.daily_wage_until
//                     ? dayjs(emp.daily_wage_until).endOf("month")
//                     : null;

//                 const isDailyWageBlocked =
//                     isDailyWageJoiningMonth &&
//                     dailyWageUntil &&
//                     (
//                         loopDate.isBefore(dailyWageUntil, "month") ||
//                         loopDate.isSame(dailyWageUntil, "month")
//                     );

//                 // -------------------------------------------------------------
//                 // Final Blocking
//                 // -------------------------------------------------------------
//                 const blockedStatus =
//                     (isBeforeJoiningMonth || isDailyWageBlocked)
//                         ? "BLOCKED"
//                         : null;





//                 casualPool.push(
//                     {
//                         year,
//                         monthIndex: mIdx,
//                         half: "1H",
//                         usedDate: blockedStatus
//                     },
//                     {
//                         year,
//                         monthIndex: mIdx,
//                         half: "2H",
//                         usedDate: blockedStatus
//                     }
//                 );

//                 sickPool.push(
//                     {
//                         year,
//                         monthIndex: mIdx,
//                         half: "1H",
//                         usedDate: blockedStatus
//                     },
//                     {
//                         year,
//                         monthIndex: mIdx,
//                         half: "2H",
//                         usedDate: blockedStatus
//                     }
//                 );

//                 loopDate = loopDate.add(1, "month");
//             }

//             const earnedMap: Record<number, { taken: number; available: number }> = {};

//             for (const m of FINANCIAL_MONTHS) {
//                 // const allocationMonth = dayjs().month(m.index);
//                 const allocationMonth = dayjs(`${fyStartYear}-${String(m.index + 1).padStart(2, "0")}-01`);


//                 const isDailyWageJoiningMonth =
//                     emp.is_daily_wage_joining_month === true ||
//                     String(emp.is_daily_wage_joining_month) === "true";

//                 const dailyWageUntil = emp.daily_wage_until
//                     ? dayjs(emp.daily_wage_until).endOf("month")
//                     : null;

//                 if (
//                     isDailyWageJoiningMonth &&
//                     dailyWageUntil &&
//                     (
//                         allocationMonth.isBefore(dailyWageUntil, "month") ||
//                         allocationMonth.isSame(dailyWageUntil, "month")
//                     )
//                 ) {
//                     earnedMap[m.index] = {
//                         taken: 0,
//                         available: 0
//                     };
//                     continue;
//                 }

//                 earnedMap[m.index] = {
//                     taken: 0,
//                     available: creditMap[emp.id]?.[m.index] || 0
//                 };


//             }



//             const historicalTakenLeaves = (employeeLeavesMap[emp.id] || []).filter(
//                 l =>
//                     (
//                         l.status === "approved" ||
//                         l.status === "Unauthorized_Leave" ||
//                         l.status === "taken"
//                     ) &&
//                     !!l.allocated_type
//             );

//             for (const leave of historicalTakenLeaves) {
//                 if (!leave.allocated_type) continue;

//                 const parts = leave.allocated_type.split("_");

//                 if (leave.allocated_type.startsWith("casual")) {
//                     const year = Number(parts[2]);
//                     const month = Number(parts[3]) - 1;

//                     const slot = casualPool.find(
//                         s =>
//                             s.year === year &&
//                             s.monthIndex === month &&
//                             s.half === leave.half
//                     );

//                     if (slot) slot.usedDate = leave.leave_date;
//                 } else if (leave.allocated_type.startsWith("sick")) {
//                     const year = Number(parts[2]);
//                     const month = Number(parts[3]) - 1;

//                     const slot = sickPool.find(
//                         s =>
//                             s.year === year &&
//                             s.monthIndex === month &&
//                             s.half === leave.half
//                     );

//                     if (slot) slot.usedDate = leave.leave_date;
//                 } else if (leave.allocated_type.startsWith("earned")) {
//                     const month = Number(parts[2]) - 1;

//                     if (earnedMap[month]) {
//                         earnedMap[month].taken += 0.5;
//                     }
//                 }
//             }

//             dynamicPoolCache[emp.employee_code] = {
//                 casual: casualPool,
//                 sick: sickPool,
//                 earned: earnedMap
//             };

//         }






//         const uploadedMonth = rawAbsentAndHalfPresentList.length
//             ? dayjs(rawAbsentAndHalfPresentList[0].leave_date).month()
//             : dayjs().month();

//         const uploadedYear = rawAbsentAndHalfPresentList.length
//             ? dayjs(rawAbsentAndHalfPresentList[0].leave_date).year()
//             : dayjs().year();

//         console.log("========== UNUSED CL / SL SLOTS ==========");

//         const unusedSlots: any[] = [];

//         Object.entries(dynamicPoolCache).forEach(([empCode, pools]: any) => {

//             const emp = dbEmployees.find(
//                 e => String(e.employee_code).trim() === String(empCode).trim()
//             );

//             ["casual", "sick"].forEach(type => {

//                 pools[type]
//                     .filter((slot: LeaveSlot) => {

//                         const slotFinancialOrder =
//                             slot.monthIndex >= 3
//                                 ? slot.monthIndex - 3
//                                 : slot.monthIndex + 9;

//                         const uploadedFinancialOrder =
//                             uploadedMonth >= 3
//                                 ? uploadedMonth - 3
//                                 : uploadedMonth + 9;

//                         return (
//                             slot.usedDate === null &&
//                             slot.year === uploadedYear &&
//                             slotFinancialOrder <= uploadedFinancialOrder
//                         );

//                     })
//                     .forEach((slot: LeaveSlot) => {

//                         unusedSlots.push({
//                             Employee: emp?.full_name ?? "",
//                             EmployeeCode: emp?.employee_code ?? "",
//                             LeaveType: type.toUpperCase(),
//                             Month: FINANCIAL_MONTHS.find(
//                                 m => m.index === slot.monthIndex
//                             )?.name,
//                             Year: slot.year,
//                             Half: slot.half
//                         });

//                     });

//             });

//         });

//         // Sort nicely before printing
//         unusedSlots.sort((a, b) =>
//             a.Employee.localeCompare(b.Employee) ||
//             a.LeaveType.localeCompare(b.LeaveType) ||
//             FINANCIAL_MONTHS.findIndex(m => m.name === a.Month) -
//             FINANCIAL_MONTHS.findIndex(m => m.name === b.Month) ||
//             a.Half.localeCompare(b.Half)
//         );

//         // Only ONE table
//         console.table(unusedSlots);

//         console.log("Total Unused Slots:", unusedSlots.length);
//         console.log("==========================================");


//         const leavesToUpdateWithAllocation: Array<{
//             id: string;
//             allocated_type: string | null;
//         }> = [];
//         const unauthorizedLeavesToInsert: any[] = [];
//         const finalRows: DiscrepancyRow[] = [];
//         const staffLeaveCounter: Record<string, { name: string; count: number }> = {};

//         let matchedCounter = 0;
//         let unauthorizedCounter = 0;
//         let invalidCodeCounter = 0;


//         // =====================================================
//         // FULL-DAY FIRST, THEN HALF-DAY
//         // WITHIN EACH GROUP, PROCESS OLDEST DATE FIRST
//         // =====================================================

//         const orderedLeaves = [...rawAbsentAndHalfPresentList]
//             .map((item, originalIndex) => ({
//                 ...item,
//                 _originalIndex: originalIndex,
//                 _isHalfDay: isHalfDayAttendance(item.excel_status),
//             }))
//             .sort((a, b) => {

//                 // Full-day records always come before half-day records.
//                 if (a._isHalfDay !== b._isHalfDay) {
//                     return a._isHalfDay ? 1 : -1;
//                 }

//                 // Within each group, process chronologically.
//                 const dateDifference =
//                     dayjs(a.leave_date).valueOf() -
//                     dayjs(b.leave_date).valueOf();

//                 if (dateDifference !== 0) {
//                     return dateDifference;
//                 }

//                 return a._originalIndex - b._originalIndex;
//             });



//         orderedLeaves.forEach((item, index) => {
//             if (!item.employee_code || !item.leave_date) return;

//             const empCode = String(item.employee_code).trim();
//             const employee = employeeMap[empCode] || employeeMap[empCode.replace(/^0+/, "")];
//             const pools = dynamicPoolCache[empCode];

//             const isFullDayRow = !isHalfDayAttendance(item.excel_status);
//             const incrementalWeight = isFullDayRow ? 1.0 : 0.5;

//             if (!staffLeaveCounter[empCode]) {
//                 staffLeaveCounter[empCode] = { name: employee?.full_name || "⚠️ UNKNOWN EMPLOYEE", count: 0 };
//             }
//             staffLeaveCounter[empCode].count += incrementalWeight;

//             if (!employee || !pools) {
//                 invalidCodeCounter++;
//                 finalRows.push({
//                     key: `err-${index}`,
//                     leave_id: "N/A",
//                     employee_code: empCode,
//                     full_name: "⚠️ UNKNOWN EMPLOYEE (Not in DB)",
//                     leave_date: item.leave_date,
//                     excel_status: item.excel_status,
//                     db_status: "Rejected / Skipped",
//                     allocated_type: "NONE",
//                     is_match: false,
//                     issue_type: "INVALID_EMP_CODE",
//                 });
//                 return;
//             }

//             const dbMatches = totalLeaveMap[`${empCode}_${item.leave_date}`] || [];
//             const leaveDay = dayjs(item.leave_date);
//             const joiningDate = dayjs(employee.joining_date);

//             let matchFound = false;
//             let calculatedAllocationsForThisRow: (string | null)[] = [];


//             const processSlotAllocation = (targetHalf: "1H" | "2H") => {
//                 const record = dbMatches.find(m => m.half === targetHalf);
//                 const joiningDate = dayjs(employee.joining_date);

//                 // --------------------------------------------------
//                 // Mid-Month Joiner Flag
//                 // Checks if staff joined after the 1st AND has the daily wage flag enabled
//                 // --------------------------------------------------
//                 const dailyWageUntil = employee.daily_wage_until
//                     ? dayjs(employee.daily_wage_until).endOf("month")
//                     : null;

//                 const isMidMonthJoiningMonth =
//                     (employee.is_daily_wage_joining_month === true ||
//                         String(employee.is_daily_wage_joining_month) === "true")
//                     &&
//                     dailyWageUntil &&
//                     (
//                         leaveDay.isBefore(dailyWageUntil, "day") ||
//                         leaveDay.isSame(dailyWageUntil, "day")
//                     );


//                 // =====================================================
//                 // EXISTING ALLOCATION
//                 // NEVER ALLOCATE THE SAME RECORD AGAIN
//                 // =====================================================

//                 if (
//                     record &&
//                     record.allocated_type &&
//                     (
//                         record.status === "approved" ||
//                         record.status === "taken" ||
//                         record.status === "Unauthorized_Leave"
//                     )
//                 ) {
//                     matchFound = true;

//                     calculatedAllocationsForThisRow.push(
//                         record.allocated_type
//                     );

//                     return;
//                 }


//                 // --------------------------------------------------
//                 // 2. Approved but allocation missing
//                 // --------------------------------------------------
//                 if (
//                     record &&
//                     (
//                         record.status === "approved" ||
//                         record.status === "taken"
//                     ) &&
//                     !record.allocated_type
//                 ) {
//                     // If mid-month joiner with daily wage flag, set to "LOP". 
//                     // Otherwise use standard leave allocation (CL/EL/SL/LOP).
//                     const targetAllocatedType = isMidMonthJoiningMonth
//                         ? "LOP"
//                         : decideLeaveType(
//                             pools,
//                             leaveDay,
//                             employee,
//                             dbLeaves.filter(l => l.employee_id === employee.id),
//                             targetHalf
//                         );

//                     if (!targetAllocatedType) return;

//                     record.allocated_type = targetAllocatedType;

//                     leavesToUpdateWithAllocation.push({
//                         id: record.id,
//                         allocated_type: targetAllocatedType
//                     });

//                     calculatedAllocationsForThisRow.push(targetAllocatedType);
//                     matchFound = true;
//                     return;
//                 }

//                 // --------------------------------------------------
//                 // 3. Auto-Allocation for Unauthorized / Biometric Absences
//                 // --------------------------------------------------
//                 const targetAllocatedType = isMidMonthJoiningMonth
//                     ? "LOP"
//                     : decideLeaveType(
//                         pools,
//                         leaveDay,
//                         employee,
//                         dbLeaves.filter(l => l.employee_id === employee.id),
//                         targetHalf
//                     );

//                 // Existing Unauthorized Leave record in DB
//                 if (
//                     record &&
//                     record.status === "Unauthorized_Leave"
//                 ) {
//                     if (targetAllocatedType !== null) {
//                         record.allocated_type = targetAllocatedType;
//                     }

//                     leavesToUpdateWithAllocation.push({
//                         id: record.id,
//                         allocated_type: targetAllocatedType
//                     });
//                 }
//                 // Create new Unauthorized Leave
//                 else {
//                     if (!targetAllocatedType) return;

//                     unauthorizedLeavesToInsert.push({
//                         employee_id: employee.id,
//                         employee_name: employee.full_name,
//                         department: employee.department,
//                         leave_date: item.leave_date,
//                         half: targetHalf,
//                         type: "Leave",
//                         allocated_type: targetAllocatedType,
//                         reason: isMidMonthJoiningMonth
//                             ? "Auto-created: Mid-month joiner (Daily Wage / LOP)"
//                             : "Auto-created from biometric",
//                         status: "Unauthorized_Leave",
//                         frozen: false
//                     });

//                     dbLeaves.push({
//                         id: `temp_${employee.id}_${item.leave_date}_${targetHalf}`,
//                         employee_id: employee.id,
//                         leave_date: item.leave_date,
//                         half: targetHalf,
//                         allocated_type: targetAllocatedType,
//                         status: "Unauthorized_Leave",
//                         frozen: false
//                     });
//                 }

//                 calculatedAllocationsForThisRow.push(targetAllocatedType);
//             };




//             // =====================================================
//             // FULL DAY: ALLOCATE BOTH HALVES FIRST
//             // HALF DAY: ALLOCATE ONLY THE SPECIFIED HALF
//             // =====================================================

//             if (isFullDayRow) {

//                 processSlotAllocation("1H");

//                 processSlotAllocation("2H");

//             } else {

//                 const targetHalf = getAttendanceHalf(item.excel_status);

//                 processSlotAllocation(targetHalf);
//             }

//             if (matchFound) matchedCounter++;
//             else unauthorizedCounter++;

//             if (!employee || !pools) {
//                 finalRows.push({
//                     key: index.toString(),
//                     leave_id: "",
//                     employee_code: item.employee_code,
//                     full_name: "Employee not found",
//                     leave_date: item.leave_date,
//                     excel_status: item.excel_status,
//                     db_status: "Employee code missing",
//                     allocated_type: "",
//                     is_match: false,
//                     issue_type: "INVALID_EMP_CODE",
//                 });
//             }
//         });

//         // Submit updates/insertions to DB
//         if (leavesToUpdateWithAllocation.length > 0) {
//             for (const item of leavesToUpdateWithAllocation) {
//                 await supabase.schema("leave_management").from("leaves")
//                     .update({
//                         allocated_type: item.allocated_type,
//                         allocation_source_year: null,
//                         allocation_source_month: null,
//                         allocation_source_type: null
//                     })
//                     .eq("id", item.id)
//                     .eq("frozen", false);
//             }
//         }

//         if (unauthorizedLeavesToInsert.length > 0) {
//             const { error: insertError } = await supabase.schema("leave_management")
//                 .from("leaves").insert(unauthorizedLeavesToInsert);
//             if (insertError) throw insertError;
//         }

//         const summariesList: StaffSummary[] = Object.keys(staffLeaveCounter).map(code => ({
//             employee_code: code,
//             full_name: staffLeaveCounter[code].name,
//             total_leaves: staffLeaveCounter[code].count,
//         }));

//         setStaffSummaries(summariesList);
//         setSummaryStats({
//             totalRows: orderedLeaves.length,
//             matchedCount: matchedCounter,
//             unauthorizedCreated: unauthorizedCounter,
//             invalidCodes: invalidCodeCounter,
//         });
//         setDiscrepancies(finalRows);
//         setFileUploaded(true);
//     };

//     // ==========================================
//     // ACTION HANDLER: EXCEL FILE UPLOAD
//     // ==========================================
//     const handleFileUpload = (file: RcFile): boolean => {
//         setLoading(true);
//         setDiscrepancies([]);
//         setStaffSummaries([]);
//         setFileUploaded(false);

//         const reader = new FileReader();
//         reader.onload = async (e) => {
//             try {
//                 const data = e.target?.result;
//                 // 🌟 IMPROVED: Using ArrayBuffer instead of binary string for better encoding support
//                 const workbook = XLSX.read(data, { type: "array", cellDates: true });
//                 const sheetName = workbook.SheetNames[0];
//                 const worksheet = workbook.Sheets[sheetName];
//                 const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

//                 const { data: dbEmployees, error: dbError } = await supabase
//                     .schema("leave_management")
//                     .from("employees")
//                     .select("employee_code, is_permanently_daily, daily_wage_until, is_daily_wage_joining_month")
//                     .eq("role", "staff");

//                 if (dbError) throw new Error(`Could not fetch employee configurations: ${dbError.message}`);
//                 // 👆 --------------------------------- 👆

//                 let currentEmpCode = "";
//                 const rawAbsentAndHalfPresentList: any[] = [];

//                 rawRows.forEach((row: any[]) => {
//                     if (!row || row.length === 0) return;

//                     // Match employee code row header
//                     const rowText = row.join(" ");
//                     if (rowText.includes("Emp Code:") || rowText.includes("Employee Code:")) {
//                         const empCodeIndex = row.findIndex(
//                             (cell) => cell && (String(cell).includes("Emp Code:") || String(cell).includes("Employee Code:"))
//                         );
//                         if (empCodeIndex !== -1 && row[empCodeIndex + 1]) {
//                             currentEmpCode = String(row[empCodeIndex + 1]).trim();
//                         }
//                         return;
//                     }

//                     // Locate date column
//                     let dateStr = "";
//                     for (const cell of row) {
//                         if (!cell) continue;

//                         if (cell instanceof Date) {
//                             dateStr = dayjs(cell).format("DD-MMM-YYYY");
//                             break;
//                         }

//                         const value = String(cell).trim();
//                         // 🌟 IMPROVED: Handles both single/double digit days (e.g., 1-Jan-2026 vs 01-Jan-2026)
//                         if (/^\d{1,2}[-\/][A-Za-z]{3}[-\/]\d{4}$/.test(value)) {
//                             dateStr = value;
//                             break;
//                         }
//                     }

//                     const isDateRow = Boolean(dateStr) && dayjs(dateStr).isValid();

//                     if (isDateRow && currentEmpCode) {
//                         const standardizedDate = dayjs(dateStr).format("YYYY-MM-DD");

//                         const empRecord = dbEmployees?.find(
//                             (emp) => String(emp.employee_code).trim() === currentEmpCode
//                         );

//                         if (empRecord) {
//                             if (empRecord.is_permanently_daily) return;


//                         }
//                         let statusStr = "";

//                         // 🌟 IMPROVED: Dynamic status detection
//                         for (let i = 2; i < row.length; i++) {
//                             const cellVal = row[i] ? String(row[i]).trim() : "";
//                             if (!cellVal) continue;

//                             const lower = cellVal.toLowerCase();
//                             if (
//                                 lower.includes("absent") ||
//                                 lower.includes("present") ||
//                                 lower.includes("weeklyoff") ||
//                                 lower.includes("no outpunch") ||
//                                 lower.includes("1/2") ||
//                                 lower.includes("½")
//                             ) {
//                                 statusStr = cellVal;
//                                 // Keep going if we hit standard 'present' to see if a more specific flag (like ½present) exists in later cells
//                                 if (lower !== "present") {
//                                     break;
//                                 }
//                             }
//                         }

//                         // const standardizedDate = dayjs(dateStr).format("YYYY-MM-DD");
//                         const lowerStatus = statusStr.toLowerCase();

//                         // Filter relevant non-full presence statuses
//                         if (
//                             lowerStatus.includes("absent") ||
//                             lowerStatus.includes("½present") ||
//                             lowerStatus.includes("half") ||
//                             lowerStatus.includes("1/2") ||
//                             lowerStatus.includes("no outpunch")
//                         ) {
//                             rawAbsentAndHalfPresentList.push({
//                                 employee_code: String(currentEmpCode).trim(),
//                                 leave_date: standardizedDate,
//                                 excel_status: statusStr,
//                             });
//                         }
//                     }
//                 });

//                 await runReconciliationEngine(rawAbsentAndHalfPresentList);
//                 message.success("Reconciliation successfully synchronized!");

//             } catch (err: any) {
//                 console.error(err);
//                 message.error(err.message || "An error occurred during reconciliation");
//             } finally {
//                 setLoading(false);
//             }
//         };

//         reader.readAsArrayBuffer(file);
//         return false;
//     };


//     // =============================================
//     // FREEZE BUTTON
//     // =============================================



//     const handleFreezeAllocation = async () => {
//         try {
//             setLoading(true);

//             // 1. Freeze all leave records
//             const { data, error } = await supabase
//                 .schema("leave_management")
//                 .from("leaves")
//                 .update({
//                     frozen: true,
//                     frozen_at: new Date().toISOString(),
//                 })
//                 .eq("frozen", false)
//                 .select();

//             if (error) throw error;

//             // 2. Freeze all employee joining dates
//             const { error: employeeFreezeError } = await supabase
//                 .schema("leave_management")
//                 .from("employees")
//                 .update({
//                     joining_date_frozen: true,
//                     joining_date_frozen_at: new Date().toISOString(),
//                 })
//                 .eq("joining_date_frozen", false);

//             if (employeeFreezeError) throw employeeFreezeError;

//             message.success(
//                 `${data?.length ?? 0} leave records and all employee joining dates frozen successfully 🔒`
//             );

//         } catch (err: any) {
//             console.error(err);
//             message.error(err.message || "Freeze failed");
//         } finally {
//             setLoading(false);
//         }
//     };



//     const columns = [
//         {
//             title: "Emp Code",
//             dataIndex: "employee_code",
//             render: (code: string, record: DiscrepancyRow) => {
//                 if (record.issue_type === "INVALID_EMP_CODE") {
//                     return <span style={{ color: "#ff4d4f", fontWeight: "bold" }}>{code} ⚠️</span>;
//                 }
//                 return code;
//             }
//         },
//         { title: "Employee Name", dataIndex: "full_name" },
//         { title: "Leave Date", dataIndex: "leave_date", render: (d: string) => dayjs(d).format("DD-MM-YYYY") },
//         { title: "Excel Status", dataIndex: "excel_status", render: (txt: string) => (<Tag color={txt.toLowerCase().includes("absent") ? "error" : "warning"}>{txt}</Tag>) },
//         {
//             title: "System Result Status", dataIndex: "db_status", render: (status: string, record: DiscrepancyRow) => {
//                 let color = record.issue_type === "INVALID_EMP_CODE" ? "magenta" : "red";
//                 return <Tag color={color}>{status}</Tag>;
//             }
//         },
//         { title: "Allocated Bucket", dataIndex: "allocated_type", render: (type: string) => (<span style={{ fontFamily: "monospace", fontWeight: "bold", color: "#555" }}>{type ? type.toUpperCase() : "UNASSIGNED"}</span>) },
//     ];

//     const issueRowsOnly = discrepancies.filter(row => row.issue_type !== "MATCHED");

//     return (
//         <div style={{ padding: 20, maxWidth: 1200, margin: "0 auto" }}>
//             <Card title={<Title level={3} style={{ margin: 0 }}>HR Panel Attendance Reconciliation</Title>}>
//                 <Space orientation="vertical" style={{ width: "100%" }} size="large">
//                     <Alert title="Automatic Exception Identification Enabled" description="Uploading biometric documents identifies discrepancies and records auto-allocated unauthorized leave buckets dynamically into the system logs." type="info" showIcon />

//                     {/* Button Layout Row Component */}
//                     <Space size="middle">
//                         <Upload beforeUpload={handleFileUpload} showUploadList={false} accept=".xls,.xlsx">
//                             <Button icon={<UploadOutlined />} loading={loading} type="primary">
//                                 Choose Attendance Report File
//                             </Button>
//                         </Upload>


//                         <Button
//                             type="primary"
//                             danger
//                             onClick={handleFreezeAllocation}
//                         >
//                             🔒 Freeze Leave Allocation
//                         </Button>
//                     </Space>

//                     {fileUploaded && (
//                         <>
//                             {/* Upload Brief Summary Stats */}
//                             <div style={{ backgroundColor: "#fafafa", padding: "20px", borderRadius: "8px", border: "1px solid #f0f0f0" }}>
//                                 <Title level={4} style={{ marginTop: 0, marginBottom: 16 }}><InfoCircleOutlined /> Upload Summary Metrics</Title>
//                                 <Row gutter={16}>
//                                     <Col span={6}>
//                                         <Statistic title="Total Leave Rows Processed" value={summaryStats.totalRows} />
//                                     </Col>
//                                     <Col span={6}>
//                                         <Statistic title="Auto-Resolved Pre-Approved" value={summaryStats.matchedCount} styles={{ content: { color: "#3f8600" } }} />
//                                     </Col>
//                                     <Col span={6}>
//                                         <Statistic title="Total Discrepancies Flagged" value={issueRowsOnly.length} styles={{ content: { color: "#cf1322", fontWeight: "bold" } }} />
//                                     </Col>
//                                     <Col span={6}>
//                                         <Statistic title="System Code Errors" value={summaryStats.invalidCodes} styles={{ content: { color: "#722ed1" } }} />
//                                     </Col>
//                                 </Row>
//                             </div>

//                             {/* Single Line Per Staff Statement Sheet Summary */}
//                             <Card title={<span style={{ fontWeight: "600" }}><UserOutlined /> Staff Consolidated Overview Statements</span>} size="small" style={{ borderColor: "#d9d9d9" }}>
//                                 <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px' }}>
//                                     {staffSummaries.map((staff) => (
//                                         <div key={staff.employee_code} style={{
//                                             display: 'flex',
//                                             alignItems: 'center',
//                                             padding: "6px 0",
//                                             borderBottom: '1px solid #f0f0f0'
//                                         }}>
//                                             <Text strong style={{ width: "80px" }}>{staff.employee_code}</Text>
//                                             <Text style={{ width: "200px" }}>{staff.full_name}</Text>
//                                             <div style={{ flex: 1 }}>
//                                                 <Text type="secondary">Total Sheet Leave Counted: </Text>
//                                                 <Tag color="blue" style={{ fontWeight: "bold" }}>{staff.total_leaves} Day(s)</Tag>
//                                             </div>
//                                         </div>
//                                     ))}
//                                 </div>
//                             </Card>

//                             {/* Discrepancies Table Log */}
//                             <Title level={4} style={{ marginBottom: 8, marginTop: 12 }}><AlertOutlined style={{ color: "#cf1322" }} /> System Discrepancies & Flagged Action Items ({issueRowsOnly.length})</Title>
//                             <Table
//                                 dataSource={issueRowsOnly}
//                                 columns={columns}
//                                 loading={loading}
//                                 pagination={{ pageSize: 10 }}
//                                 locale={{ emptyText: "No discrepancies or unauthorized leaves discovered in this statement file!" }}
//                             />
//                         </>
//                     )}
//                 </Space>
//             </Card>
//         </div>
//     );
// }



















"use client";

import { useState } from "react";
import {
    Upload,
    Button,
    Table,
    Card,
    Tag,
    message,
    Space,
    Typography,
    Alert,
    Statistic,
    Row,
    Col,
    List,
} from "antd";
import {
    UploadOutlined,
    AlertOutlined,
    UserDeleteOutlined,
    InfoCircleOutlined,
    UserOutlined,
    SyncOutlined,
} from "@ant-design/icons";
import { supabase } from "@/lib/supabase";
import * as XLSX from "xlsx";
import dayjs from "dayjs";
import type { RcFile } from "antd/es/upload/interface";

const { Title, Text } = Typography;

const FINANCIAL_MONTHS = [
    { name: "APR", index: 3 }, { name: "MAY", index: 4 }, { name: "JUN", index: 5 },
    { name: "JUL", index: 6 }, { name: "AUG", index: 7 }, { name: "SEP", index: 8 },
    { name: "OCT", index: 9 }, { name: "NOV", index: 10 }, { name: "DEC", index: 11 },
    { name: "JAN", index: 0 }, { name: "FEB", index: 1 }, { name: "MAR", index: 2 },
];

interface DiscrepancyRow {
    key: string;
    employee_code: string;
    full_name: string;
    leave_date: string;
    leave_id: string;
    excel_status: string;
    db_status: string;
    allocated_type: string;
    is_match: boolean;
    issue_type: "MATCHED" | "UNAUTHORIZED_CREATED" | "INVALID_EMP_CODE";
}

interface StaffSummary {
    employee_code: string;
    full_name: string;
    total_leaves: number;
}

interface LeaveSlot {
    year: number;
    monthIndex: number;
    half: "1H" | "2H";
    usedDate: string | null;
}

// Helper to determine if financial month A comes before or is equal to financial month B (Apr -> Mar cycle)
const isFinancialMonthBeforeOrSame = (checkMonthIdx: number, leaveMonthIdx: number): boolean => {
    const getFinancialOrder = (m: number) => (m >= 3 ? m - 3 : m + 9);
    return getFinancialOrder(checkMonthIdx) <= getFinancialOrder(leaveMonthIdx);
};





const isHalfDayAttendance = (status: string): boolean => {
    const value = String(status || "").toLowerCase();

    return (
        value.includes("½") ||
        value.includes("1/2") ||
        value.includes("half")
    );
};

const getAttendanceHalf = (
    status: string
): "1H" | "2H" => {

    const value = String(status || "").toLowerCase();

    if (
        /\b2h\b/.test(value) ||
        value.includes("second half") ||
        value.includes("2nd half")
    ) {
        return "2H";
    }

    // Default for half-day statuses without a specified half.
    return "1H";
};




const decideLeaveType = (
    pools: any,
    leaveDay: dayjs.Dayjs,
    employee: any,
    allLeaves: any[],
    currentHalf: "1H" | "2H",
    preferCasualForHalfDay: boolean = false
): string => {

    const leaveMonth = leaveDay.month();
    const leaveYear = leaveDay.year();
    const leaveDateStr = leaveDay.format("YYYY-MM-DD");

    const joiningDate = employee.joining_date
        ? dayjs(employee.joining_date)
        : dayjs(0);

    const isDailyWageJoiningMonth =
        employee.is_daily_wage_joining_month === true ||
        String(employee.is_daily_wage_joining_month) === "true";

    if (leaveDay.isBefore(joiningDate, "day")) {
        return `lop_${leaveYear}_${String(leaveMonth + 1).padStart(2, "0")}`;
    }

    const dailyWageUntil = employee.daily_wage_until
        ? dayjs(employee.daily_wage_until).endOf("month")
        : null;

    if (
        isDailyWageJoiningMonth &&
        dailyWageUntil &&
        !leaveDay.isAfter(dailyWageUntil, "day")
    ) {
        return "";
    }

   
const findAndConsumeSlot = (
    pool: any[],
    targetMonthIndex: number,
    targetYear: number,
    half: string
) => {
    // First preference: matching half (1H or 2H)
    const matchingHalf = pool?.find((s: any) =>
        !s.usedDate &&
        s.monthIndex === targetMonthIndex &&
        Number(s.year) === targetYear &&
        s.half === half
    );

    if (matchingHalf) {
        return matchingHalf;
    }

    // Second preference: use the other unused half
    return pool?.find((s: any) =>
        !s.usedDate &&
        s.monthIndex === targetMonthIndex &&
        Number(s.year) === targetYear &&
        (s.half === "1H" || s.half === "2H")
    );
};



    // =====================================================
    // HALF-DAY PREFERENCE
    // PRIORITY: CASUAL -> SICK -> EARNED
    // =====================================================

    if (preferCasualForHalfDay) {

        // 1. CASUAL - SEARCH ALL AVAILABLE OLDER MONTHS FIRST
        for (const m of FINANCIAL_MONTHS) {

            if (!isFinancialMonthBeforeOrSame(m.index, leaveMonth)) {
                continue;
            }

            const targetYear =
                m.index < 3 && leaveMonth >= 3
                    ? leaveYear + 1
                    : m.index >= 3 && leaveMonth < 3
                        ? leaveYear - 1
                        : leaveYear;

            const casualSlot = findAndConsumeSlot(
                pools.casual,
                m.index,
                targetYear,
                currentHalf
            );

            if (casualSlot) {
                casualSlot.usedDate = leaveDateStr;

                return `casual_allocated_${targetYear}_${String(
                    m.index + 1
                ).padStart(2, "0")}`;
            }
        }

        // 2. SICK - ONLY AFTER CASUAL SLOTS ARE EXHAUSTED
        for (const m of FINANCIAL_MONTHS) {

            if (!isFinancialMonthBeforeOrSame(m.index, leaveMonth)) {
                continue;
            }

            const targetYear =
                m.index < 3 && leaveMonth >= 3
                    ? leaveYear + 1
                    : m.index >= 3 && leaveMonth < 3
                        ? leaveYear - 1
                        : leaveYear;

            const sickSlot = findAndConsumeSlot(
                pools.sick,
                m.index,
                targetYear,
                currentHalf
            );

            if (sickSlot) {
                sickSlot.usedDate = leaveDateStr;

                return `sick_allocated_${targetYear}_${String(
                    m.index + 1
                ).padStart(2, "0")}`;
            }
        }
    }

    // =====================================================
    // NORMAL ALLOCATION
    // FULL-DAY: OLDEST MONTH ACROSS CL / SL
    // =====================================================

    if (!preferCasualForHalfDay) {

        for (const m of FINANCIAL_MONTHS) {

            if (!isFinancialMonthBeforeOrSame(m.index, leaveMonth)) {
                continue;
            }

            const targetYear =
                m.index < 3 && leaveMonth >= 3
                    ? leaveYear + 1
                    : m.index >= 3 && leaveMonth < 3
                        ? leaveYear - 1
                        : leaveYear;

            // Casual for this month
            const casualSlot = findAndConsumeSlot(
                pools.casual,
                m.index,
                targetYear,
                currentHalf
            );

            if (casualSlot) {
                casualSlot.usedDate = leaveDateStr;

                return `casual_allocated_${targetYear}_${String(
                    m.index + 1
                ).padStart(2, "0")}`;
            }

            // Sick for this same month
            const sickSlot = findAndConsumeSlot(
                pools.sick,
                m.index,
                targetYear,
                currentHalf
            );

            if (sickSlot) {
                sickSlot.usedDate = leaveDateStr;

                return `sick_allocated_${targetYear}_${String(
                    m.index + 1
                ).padStart(2, "0")}`;
            }
        }
    }

    // =====================================================
    // EARNED LEAVE
    // Keep the existing earned pool structure.
    // =====================================================

    for (const m of FINANCIAL_MONTHS) {

        if (!isFinancialMonthBeforeOrSame(m.index, leaveMonth)) {
            continue;
        }

        const targetYear =
            m.index < 3 && leaveMonth >= 3
                ? leaveYear + 1
                : m.index >= 3 && leaveMonth < 3
                    ? leaveYear - 1
                    : leaveYear;

        const monthStartDate = dayjs(
            `${targetYear}-${String(m.index + 1).padStart(2, "0")}-01`
        );

        if (monthStartDate.endOf("month").isBefore(joiningDate, "day")) {
            continue;
        }

        if (
            pools.earned?.[m.index] &&
            pools.earned[m.index].available -
            pools.earned[m.index].taken >= 0.5
        ) {
            pools.earned[m.index].taken += 0.5;

            return `earned_${targetYear}_${String(
                m.index + 1
            ).padStart(2, "0")}`;
        }
    }

    // =====================================================
    // LOP
    // =====================================================

    return `lop_${leaveYear}_${String(
        leaveMonth + 1
    ).padStart(2, "0")}`;
};






export default function VerifyAttendancePage() {
    const [loading, setLoading] = useState(false);
    const [discrepancies, setDiscrepancies] = useState<DiscrepancyRow[]>([]);
    const [staffSummaries, setStaffSummaries] = useState<StaffSummary[]>([]);
    const [fileUploaded, setFileUploaded] = useState(false);

    const [summaryStats, setSummaryStats] = useState({
        totalRows: 0,
        matchedCount: 0,
        unauthorizedCreated: 0,
        invalidCodes: 0,
    });

    // ==========================================
    // CORE POOL BUILDER & ENGINE RUNNER
    // ==========================================
    const runReconciliationEngine = async (rawAbsentAndHalfPresentList: any[]) => {
        // Fetch all base data arrays
        const [
            leavesResult,
            employeesResult,
            creditsResult
        ] = await Promise.all([
            supabase
                .schema("leave_management")
                .from("leaves")
                .select("id, leave_date, status, employee_id, half, allocated_type, frozen")
                .in("status", ["approved", "Unauthorized_Leave", "taken"]),

            supabase
                .schema("leave_management")
                .from("employees")
                .select("id, employee_code, full_name, department, joining_date, is_permanently_daily, daily_wage_until,is_daily_wage_joining_month"), // 🌟 ADDED STATUS COLUMNS

            supabase
                .schema("leave_management")
                .from("el_credits")
                .select("*")
        ]);

        if (leavesResult.error) throw leavesResult.error;
        if (employeesResult.error) throw employeesResult.error;
        if (creditsResult.error) throw creditsResult.error;

        const dbLeaves = leavesResult.data || [];
        const dbEmployees = employeesResult.data || [];
        const dbCredits = creditsResult.data || [];


        // =====================================================
        // BUILD FAST LOOKUP MAPS
        // =====================================================

        const employeeMap: Record<string, any> = {};
        const employeeIdMap: Record<string, any> = {};

        const employeeLeavesMap: Record<string, any[]> = {};

        const totalLeaveMap: Record<string, any[]> = {};

        const creditMap: Record<string, Record<number, number>> = {};


        // =====================================================
        // EMPLOYEE MAP
        // =====================================================

        for (const emp of dbEmployees) {

            employeeMap[String(emp.employee_code).trim()] = emp;

            employeeIdMap[emp.id] = emp;

            employeeLeavesMap[emp.id] = [];
        }


        // =====================================================
        // CREDIT MAP
        // creditMap[employeeId][month]
        // =====================================================

        for (const credit of dbCredits) {

            if (!credit.credit_date) continue;

            const month = dayjs(credit.credit_date).month();

            if (!creditMap[credit.employee_id]) {

                creditMap[credit.employee_id] = {};
            }

            creditMap[credit.employee_id][month] =
                (creditMap[credit.employee_id][month] || 0) +
                Number(credit.count || 0);
        }




        // =====================================================
        // LEAVE MAPS
        // =====================================================

        for (const leave of dbLeaves) {

            employeeLeavesMap[leave.employee_id].push(leave);

            const emp = employeeIdMap[leave.employee_id];

            if (!emp) continue;

            const mapKey =
                `${String(emp.employee_code).trim()}_${dayjs(leave.leave_date).format("YYYY-MM-DD")}`;

            if (!totalLeaveMap[mapKey]) {

                totalLeaveMap[mapKey] = [];
            }

            totalLeaveMap[mapKey].push(leave);
        }


        // =====================================================
        // BUILD DYNAMIC POOLS
        // =====================================================

        const dynamicPoolCache: Record<string, any> = {};
        const endOfCalendarBoundary = dayjs().endOf("year");

        for (const emp of dbEmployees) {
            if (!emp.joining_date) continue;

            const joinDate = dayjs(emp.joining_date);
            const casualPool: any[] = [];
            const sickPool: any[] = [];

            // 1. Determine the start of the financial year (April 1st) for the joining date
            // If joining date is Jan-Mar (e.g. Feb 2026), financial year started April previous year (2025)
            const joinYear = joinDate.year();
            const joinMonth = joinDate.month(); // 0-indexed (0 = Jan, 3 = Apr)
            const fyStartYear = joinMonth < 3 ? joinYear - 1 : joinYear;

            let loopDate = dayjs(`${fyStartYear}-04-01`).startOf("month");

            // Start loop from April 1st up to end of calendar year
            while (
                loopDate.isBefore(endOfCalendarBoundary) ||
                loopDate.isSame(endOfCalendarBoundary, "month")
            ) {
                const mIdx = loopDate.month();
                const year = loopDate.year();

                // 2. Block the entire month if it is before the employee's joining month
                // Last month that should be blocked
                // -------------------------------------------------------------
                // 1. Block months before the employee joined
                // -------------------------------------------------------------
                const isBeforeJoiningMonth = loopDate.isBefore(joinDate, "month");

                // -------------------------------------------------------------
                // 2. Daily Wage Joining Month
                // -------------------------------------------------------------
                const isDailyWageJoiningMonth =
                    emp.is_daily_wage_joining_month === true ||
                    String(emp.is_daily_wage_joining_month) === "true";

                const dailyWageUntil = emp.daily_wage_until
                    ? dayjs(emp.daily_wage_until).endOf("month")
                    : null;

                const isDailyWageBlocked =
                    isDailyWageJoiningMonth &&
                    dailyWageUntil &&
                    (
                        loopDate.isBefore(dailyWageUntil, "month") ||
                        loopDate.isSame(dailyWageUntil, "month")
                    );

                // -------------------------------------------------------------
                // Final Blocking
                // -------------------------------------------------------------
                const blockedStatus =
                    (isBeforeJoiningMonth || isDailyWageBlocked)
                        ? "BLOCKED"
                        : null;





                casualPool.push(
                    {
                        year,
                        monthIndex: mIdx,
                        half: "1H",
                        usedDate: blockedStatus
                    },
                    {
                        year,
                        monthIndex: mIdx,
                        half: "2H",
                        usedDate: blockedStatus
                    }
                );

                sickPool.push(
                    {
                        year,
                        monthIndex: mIdx,
                        half: "1H",
                        usedDate: blockedStatus
                    },
                    {
                        year,
                        monthIndex: mIdx,
                        half: "2H",
                        usedDate: blockedStatus
                    }
                );

                loopDate = loopDate.add(1, "month");
            }

            const earnedMap: Record<number, { taken: number; available: number }> = {};

            for (const m of FINANCIAL_MONTHS) {
                // const allocationMonth = dayjs().month(m.index);
                const allocationMonth = dayjs(`${fyStartYear}-${String(m.index + 1).padStart(2, "0")}-01`);


                const isDailyWageJoiningMonth =
                    emp.is_daily_wage_joining_month === true ||
                    String(emp.is_daily_wage_joining_month) === "true";

                const dailyWageUntil = emp.daily_wage_until
                    ? dayjs(emp.daily_wage_until).endOf("month")
                    : null;

                if (
                    isDailyWageJoiningMonth &&
                    dailyWageUntil &&
                    (
                        allocationMonth.isBefore(dailyWageUntil, "month") ||
                        allocationMonth.isSame(dailyWageUntil, "month")
                    )
                ) {
                    earnedMap[m.index] = {
                        taken: 0,
                        available: 0
                    };
                    continue;
                }

                earnedMap[m.index] = {
                    taken: 0,
                    available: creditMap[emp.id]?.[m.index] || 0
                };


            }



            const historicalTakenLeaves = (employeeLeavesMap[emp.id] || []).filter(
                l =>
                    (
                        l.status === "approved" ||
                        l.status === "Unauthorized_Leave" ||
                        l.status === "taken"
                    ) &&
                    !!l.allocated_type
            );

            for (const leave of historicalTakenLeaves) {
                if (!leave.allocated_type) continue;

                const parts = leave.allocated_type.split("_");

                if (leave.allocated_type.startsWith("casual")) {
                    const year = Number(parts[2]);
                    const month = Number(parts[3]) - 1;

                    const slot = casualPool.find(
                        s =>
                            s.year === year &&
                            s.monthIndex === month &&
                            s.half === leave.half
                    );

                    if (slot) slot.usedDate = leave.leave_date;
                } else if (leave.allocated_type.startsWith("sick")) {
                    const year = Number(parts[2]);
                    const month = Number(parts[3]) - 1;

                    const slot = sickPool.find(
                        s =>
                            s.year === year &&
                            s.monthIndex === month &&
                            s.half === leave.half
                    );

                    if (slot) slot.usedDate = leave.leave_date;
                } else if (leave.allocated_type.startsWith("earned")) {
                    const month = Number(parts[2]) - 1;

                    if (earnedMap[month]) {
                        earnedMap[month].taken += 0.5;
                    }
                }
            }

            dynamicPoolCache[emp.employee_code] = {
                casual: casualPool,
                sick: sickPool,
                earned: earnedMap
            };

        }






        const uploadedMonth = rawAbsentAndHalfPresentList.length
            ? dayjs(rawAbsentAndHalfPresentList[0].leave_date).month()
            : dayjs().month();

        const uploadedYear = rawAbsentAndHalfPresentList.length
            ? dayjs(rawAbsentAndHalfPresentList[0].leave_date).year()
            : dayjs().year();

        console.log("========== UNUSED CL / SL SLOTS ==========");

        const unusedSlots: any[] = [];

        Object.entries(dynamicPoolCache).forEach(([empCode, pools]: any) => {

            const emp = dbEmployees.find(
                e => String(e.employee_code).trim() === String(empCode).trim()
            );

            ["casual", "sick"].forEach(type => {

                pools[type]
                    .filter((slot: LeaveSlot) => {

                        const slotFinancialOrder =
                            slot.monthIndex >= 3
                                ? slot.monthIndex - 3
                                : slot.monthIndex + 9;

                        const uploadedFinancialOrder =
                            uploadedMonth >= 3
                                ? uploadedMonth - 3
                                : uploadedMonth + 9;

                        return (
                            slot.usedDate === null &&
                            slot.year === uploadedYear &&
                            slotFinancialOrder <= uploadedFinancialOrder
                        );

                    })
                    .forEach((slot: LeaveSlot) => {

                        unusedSlots.push({
                            Employee: emp?.full_name ?? "",
                            EmployeeCode: emp?.employee_code ?? "",
                            LeaveType: type.toUpperCase(),
                            Month: FINANCIAL_MONTHS.find(
                                m => m.index === slot.monthIndex
                            )?.name,
                            Year: slot.year,
                            Half: slot.half
                        });

                    });

            });

        });

        // Sort nicely before printing
        unusedSlots.sort((a, b) =>
            a.Employee.localeCompare(b.Employee) ||
            a.LeaveType.localeCompare(b.LeaveType) ||
            FINANCIAL_MONTHS.findIndex(m => m.name === a.Month) -
            FINANCIAL_MONTHS.findIndex(m => m.name === b.Month) ||
            a.Half.localeCompare(b.Half)
        );

        // Only ONE table
        console.table(unusedSlots);

        console.log("Total Unused Slots:", unusedSlots.length);
        console.log("==========================================");


        const leavesToUpdateWithAllocation: Array<{
            id: string;
            allocated_type: string | null;
        }> = [];
        const unauthorizedLeavesToInsert: any[] = [];
        const finalRows: DiscrepancyRow[] = [];
        const staffLeaveCounter: Record<string, { name: string; count: number }> = {};

        let matchedCounter = 0;
        let unauthorizedCounter = 0;
        let invalidCodeCounter = 0;


        // =====================================================
        // FULL-DAY FIRST, THEN HALF-DAY
        // WITHIN EACH GROUP, PROCESS OLDEST DATE FIRST
        // =====================================================

        const orderedLeaves = [...rawAbsentAndHalfPresentList]
            .map((item, originalIndex) => ({
                ...item,
                _originalIndex: originalIndex,
                _isHalfDay: isHalfDayAttendance(item.excel_status),
            }))
            .sort((a, b) => {

                // Full-day records always come before half-day records.
                if (a._isHalfDay !== b._isHalfDay) {
                    return a._isHalfDay ? 1 : -1;
                }

                // Within each group, process chronologically.
                const dateDifference =
                    dayjs(a.leave_date).valueOf() -
                    dayjs(b.leave_date).valueOf();

                if (dateDifference !== 0) {
                    return dateDifference;
                }

                return a._originalIndex - b._originalIndex;
            });



        orderedLeaves.forEach((item, index) => {
            if (!item.employee_code || !item.leave_date) return;

            const empCode = String(item.employee_code).trim();
            const employee = employeeMap[empCode] || employeeMap[empCode.replace(/^0+/, "")];
            const pools = dynamicPoolCache[empCode];

            const isFullDayRow = !isHalfDayAttendance(item.excel_status);
            const incrementalWeight = isFullDayRow ? 1.0 : 0.5;

            if (!staffLeaveCounter[empCode]) {
                staffLeaveCounter[empCode] = { name: employee?.full_name || "⚠️ UNKNOWN EMPLOYEE", count: 0 };
            }
            staffLeaveCounter[empCode].count += incrementalWeight;

            if (!employee || !pools) {
                invalidCodeCounter++;
                finalRows.push({
                    key: `err-${index}`,
                    leave_id: "N/A",
                    employee_code: empCode,
                    full_name: "⚠️ UNKNOWN EMPLOYEE (Not in DB)",
                    leave_date: item.leave_date,
                    excel_status: item.excel_status,
                    db_status: "Rejected / Skipped",
                    allocated_type: "NONE",
                    is_match: false,
                    issue_type: "INVALID_EMP_CODE",
                });
                return;
            }

            const dbMatches = totalLeaveMap[`${empCode}_${item.leave_date}`] || [];
            const leaveDay = dayjs(item.leave_date);
            const joiningDate = dayjs(employee.joining_date);

            let matchFound = false;
            let calculatedAllocationsForThisRow: (string | null)[] = [];


const processSlotAllocation = (
    targetHalf: "1H" | "2H",
    preferCasualForHalfDay: boolean
) => {

    const joiningDate = dayjs(employee.joining_date);

    // --------------------------------------------------
    // Determine allocation half for half-day absences
    // --------------------------------------------------

    let allocationHalf = targetHalf;

    if (preferCasualForHalfDay) {

        const previousHalfDayLeaves = dbLeaves
            .filter((leave: any) =>
                leave.employee_id === employee.id &&
                dayjs(leave.leave_date).isSame(leaveDay, "month") &&
                (
                    leave.status === "approved" ||
                    leave.status === "taken" ||
                    leave.status === "Unauthorized_Leave"
                ) &&
                leave.half &&
                (leave.half === "1H" || leave.half === "2H") &&
                leave.allocated_type
            )
            .sort((a: any, b: any) =>
                dayjs(a.leave_date).valueOf() -
                dayjs(b.leave_date).valueOf()
            );

        const previousCount = previousHalfDayLeaves.filter(
            (leave: any) =>
                dayjs(leave.leave_date).isBefore(leaveDay, "day")
        ).length;

        allocationHalf = previousCount % 2 === 0 ? "1H" : "2H";
    }

    const record = dbMatches.find(m => m.half === targetHalf);

    // --------------------------------------------------
    // Mid-Month Joiner Flag
    // --------------------------------------------------

    const dailyWageUntil = employee.daily_wage_until
        ? dayjs(employee.daily_wage_until).endOf("month")
        : null;

    const isMidMonthJoiningMonth =
        (
            employee.is_daily_wage_joining_month === true ||
            String(employee.is_daily_wage_joining_month) === "true"
        ) &&
        dailyWageUntil &&
        (
            leaveDay.isBefore(dailyWageUntil, "day") ||
            leaveDay.isSame(dailyWageUntil, "day")
        );

    // =====================================================
    // EXISTING ALLOCATION
    // =====================================================

    if (
        record &&
        record.allocated_type &&
        (
            record.status === "approved" ||
            record.status === "taken" ||
            record.status === "Unauthorized_Leave"
        )
    ) {
        matchFound = true;

        calculatedAllocationsForThisRow.push(
            record.allocated_type
        );

        return;
    }

    // --------------------------------------------------
    // Approved but allocation missing
    // --------------------------------------------------

    if (
        record &&
        (
            record.status === "approved" ||
            record.status === "taken"
        ) &&
        !record.allocated_type
    ) {

        const targetAllocatedType = isMidMonthJoiningMonth
            ? "LOP"
            : decideLeaveType(
                pools,
                leaveDay,
                employee,
                dbLeaves.filter(l => l.employee_id === employee.id),
                allocationHalf,
                preferCasualForHalfDay
            );

        if (!targetAllocatedType) return;

        record.allocated_type = targetAllocatedType;

        leavesToUpdateWithAllocation.push({
            id: record.id,
            allocated_type: targetAllocatedType
        });

        calculatedAllocationsForThisRow.push(targetAllocatedType);
        matchFound = true;
        return;
    }

    // --------------------------------------------------
    // Auto-Allocation for Unauthorized / Biometric Absences
    // --------------------------------------------------

    const targetAllocatedType = isMidMonthJoiningMonth
        ? "LOP"
        : decideLeaveType(
            pools,
            leaveDay,
            employee,
            dbLeaves.filter(l => l.employee_id === employee.id),
            allocationHalf,
            preferCasualForHalfDay
        );

    // Existing Unauthorized Leave record
    if (
        record &&
        record.status === "Unauthorized_Leave"
    ) {

        if (targetAllocatedType !== null) {
            record.allocated_type = targetAllocatedType;
        }

        leavesToUpdateWithAllocation.push({
            id: record.id,
            allocated_type: targetAllocatedType
        });
    }

    // Create new Unauthorized Leave
    else {

        if (!targetAllocatedType) return;

        unauthorizedLeavesToInsert.push({
            employee_id: employee.id,
            employee_name: employee.full_name,
            department: employee.department,
            leave_date: item.leave_date,
            half: allocationHalf,
            type: "Leave",
            allocated_type: targetAllocatedType,
            reason: isMidMonthJoiningMonth
                ? "Auto-created: Mid-month joiner (Daily Wage / LOP)"
                : "Auto-created from biometric",
            status: "Unauthorized_Leave",
            frozen: false
        });

        dbLeaves.push({
           id: `temp_${employee.id}_${item.leave_date}_${allocationHalf}`,
            employee_id: employee.id,
            leave_date: item.leave_date,
            half: allocationHalf,
            allocated_type: targetAllocatedType,
            status: "Unauthorized_Leave",
            frozen: false
        });
    }

    calculatedAllocationsForThisRow.push(targetAllocatedType);
};



            // =====================================================
            // FULL DAY: ALLOCATE BOTH HALVES FIRST
            // HALF DAY: ALLOCATE ONLY THE SPECIFIED HALF
            // =====================================================

            if (isFullDayRow) {

                // Full day: normal month-by-month CL / SL priority
                processSlotAllocation("1H", false);
                processSlotAllocation("2H", false);

            } else {

                // Half day: prioritize Casual Leave across eligible months first
                const targetHalf = getAttendanceHalf(item.excel_status);

                processSlotAllocation(targetHalf, true);
            }

            if (matchFound) matchedCounter++;
            else unauthorizedCounter++;

            if (!employee || !pools) {
                finalRows.push({
                    key: index.toString(),
                    leave_id: "",
                    employee_code: item.employee_code,
                    full_name: "Employee not found",
                    leave_date: item.leave_date,
                    excel_status: item.excel_status,
                    db_status: "Employee code missing",
                    allocated_type: "",
                    is_match: false,
                    issue_type: "INVALID_EMP_CODE",
                });
            }
        });

        // Submit updates/insertions to DB
        if (leavesToUpdateWithAllocation.length > 0) {
            for (const item of leavesToUpdateWithAllocation) {
                await supabase.schema("leave_management").from("leaves")
                    .update({
                        allocated_type: item.allocated_type,
                        allocation_source_year: null,
                        allocation_source_month: null,
                        allocation_source_type: null
                    })
                    .eq("id", item.id)
                    .eq("frozen", false);
            }
        }

        if (unauthorizedLeavesToInsert.length > 0) {
            const { error: insertError } = await supabase.schema("leave_management")
                .from("leaves").insert(unauthorizedLeavesToInsert);
            if (insertError) throw insertError;
        }

        const summariesList: StaffSummary[] = Object.keys(staffLeaveCounter).map(code => ({
            employee_code: code,
            full_name: staffLeaveCounter[code].name,
            total_leaves: staffLeaveCounter[code].count,
        }));

        setStaffSummaries(summariesList);
        setSummaryStats({
            totalRows: orderedLeaves.length,
            matchedCount: matchedCounter,
            unauthorizedCreated: unauthorizedCounter,
            invalidCodes: invalidCodeCounter,
        });
        setDiscrepancies(finalRows);
        setFileUploaded(true);
    };

    // ==========================================
    // ACTION HANDLER: EXCEL FILE UPLOAD
    // ==========================================
    const handleFileUpload = (file: RcFile): boolean => {
        setLoading(true);
        setDiscrepancies([]);
        setStaffSummaries([]);
        setFileUploaded(false);

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = e.target?.result;
                // 🌟 IMPROVED: Using ArrayBuffer instead of binary string for better encoding support
                const workbook = XLSX.read(data, { type: "array", cellDates: true });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                const { data: dbEmployees, error: dbError } = await supabase
                    .schema("leave_management")
                    .from("employees")
                    .select("employee_code, is_permanently_daily, daily_wage_until, is_daily_wage_joining_month")
                    .eq("role", "staff");

                if (dbError) throw new Error(`Could not fetch employee configurations: ${dbError.message}`);
                // 👆 --------------------------------- 👆

                let currentEmpCode = "";
                const rawAbsentAndHalfPresentList: any[] = [];

                rawRows.forEach((row: any[]) => {
                    if (!row || row.length === 0) return;

                    // Match employee code row header
                    const rowText = row.join(" ");
                    if (rowText.includes("Emp Code:") || rowText.includes("Employee Code:")) {
                        const empCodeIndex = row.findIndex(
                            (cell) => cell && (String(cell).includes("Emp Code:") || String(cell).includes("Employee Code:"))
                        );
                        if (empCodeIndex !== -1 && row[empCodeIndex + 1]) {
                            currentEmpCode = String(row[empCodeIndex + 1]).trim();
                        }
                        return;
                    }

                    // Locate date column
                    let dateStr = "";
                    for (const cell of row) {
                        if (!cell) continue;

                        if (cell instanceof Date) {
                            dateStr = dayjs(cell).format("DD-MMM-YYYY");
                            break;
                        }

                        const value = String(cell).trim();
                        // 🌟 IMPROVED: Handles both single/double digit days (e.g., 1-Jan-2026 vs 01-Jan-2026)
                        if (/^\d{1,2}[-\/][A-Za-z]{3}[-\/]\d{4}$/.test(value)) {
                            dateStr = value;
                            break;
                        }
                    }

                    const isDateRow = Boolean(dateStr) && dayjs(dateStr).isValid();

                    if (isDateRow && currentEmpCode) {
                        const standardizedDate = dayjs(dateStr).format("YYYY-MM-DD");

                        const empRecord = dbEmployees?.find(
                            (emp) => String(emp.employee_code).trim() === currentEmpCode
                        );

                        if (empRecord) {
                            if (empRecord.is_permanently_daily) return;


                        }
                        let statusStr = "";

                        // 🌟 IMPROVED: Dynamic status detection
                        for (let i = 2; i < row.length; i++) {
                            const cellVal = row[i] ? String(row[i]).trim() : "";
                            if (!cellVal) continue;

                            const lower = cellVal.toLowerCase();
                            if (
                                lower.includes("absent") ||
                                lower.includes("present") ||
                                lower.includes("weeklyoff") ||
                                lower.includes("no outpunch") ||
                                lower.includes("1/2") ||
                                lower.includes("½")
                            ) {
                                statusStr = cellVal;
                                // Keep going if we hit standard 'present' to see if a more specific flag (like ½present) exists in later cells
                                if (lower !== "present") {
                                    break;
                                }
                            }
                        }

                        // const standardizedDate = dayjs(dateStr).format("YYYY-MM-DD");
                        const lowerStatus = statusStr.toLowerCase();

                        // Filter relevant non-full presence statuses
                        if (
                            lowerStatus.includes("absent") ||
                            lowerStatus.includes("½present") ||
                            lowerStatus.includes("half") ||
                            lowerStatus.includes("1/2") ||
                            lowerStatus.includes("no outpunch")
                        ) {
                            rawAbsentAndHalfPresentList.push({
                                employee_code: String(currentEmpCode).trim(),
                                leave_date: standardizedDate,
                                excel_status: statusStr,
                            });
                        }
                    }
                });

                await runReconciliationEngine(rawAbsentAndHalfPresentList);
                message.success("Reconciliation successfully synchronized!");

            } catch (err: any) {
                console.error(err);
                message.error(err.message || "An error occurred during reconciliation");
            } finally {
                setLoading(false);
            }
        };

        reader.readAsArrayBuffer(file);
        return false;
    };


    // =============================================
    // FREEZE BUTTON
    // =============================================



    const handleFreezeAllocation = async () => {
        try {
            setLoading(true);

            // 1. Freeze all leave records
            const { data, error } = await supabase
                .schema("leave_management")
                .from("leaves")
                .update({
                    frozen: true,
                    frozen_at: new Date().toISOString(),
                })
                .eq("frozen", false)
                .select();

            if (error) throw error;

            // 2. Freeze all employee joining dates
            const { error: employeeFreezeError } = await supabase
                .schema("leave_management")
                .from("employees")
                .update({
                    joining_date_frozen: true,
                    joining_date_frozen_at: new Date().toISOString(),
                })
                .eq("joining_date_frozen", false);

            if (employeeFreezeError) throw employeeFreezeError;

            message.success(
                `${data?.length ?? 0} leave records and all employee joining dates frozen successfully 🔒`
            );

        } catch (err: any) {
            console.error(err);
            message.error(err.message || "Freeze failed");
        } finally {
            setLoading(false);
        }
    };



    const columns = [
        {
            title: "Emp Code",
            dataIndex: "employee_code",
            render: (code: string, record: DiscrepancyRow) => {
                if (record.issue_type === "INVALID_EMP_CODE") {
                    return <span style={{ color: "#ff4d4f", fontWeight: "bold" }}>{code} ⚠️</span>;
                }
                return code;
            }
        },
        { title: "Employee Name", dataIndex: "full_name" },
        { title: "Leave Date", dataIndex: "leave_date", render: (d: string) => dayjs(d).format("DD-MM-YYYY") },
        { title: "Excel Status", dataIndex: "excel_status", render: (txt: string) => (<Tag color={txt.toLowerCase().includes("absent") ? "error" : "warning"}>{txt}</Tag>) },
        {
            title: "System Result Status", dataIndex: "db_status", render: (status: string, record: DiscrepancyRow) => {
                let color = record.issue_type === "INVALID_EMP_CODE" ? "magenta" : "red";
                return <Tag color={color}>{status}</Tag>;
            }
        },
        { title: "Allocated Bucket", dataIndex: "allocated_type", render: (type: string) => (<span style={{ fontFamily: "monospace", fontWeight: "bold", color: "#555" }}>{type ? type.toUpperCase() : "UNASSIGNED"}</span>) },
    ];

    const issueRowsOnly = discrepancies.filter(row => row.issue_type !== "MATCHED");

    return (
        <div style={{ padding: 20, maxWidth: 1200, margin: "0 auto" }}>
            <Card title={<Title level={3} style={{ margin: 0 }}>HR Panel Attendance Reconciliation</Title>}>
                <Space orientation="vertical" style={{ width: "100%" }} size="large">
                    <Alert title="Automatic Exception Identification Enabled" description="Uploading biometric documents identifies discrepancies and records auto-allocated unauthorized leave buckets dynamically into the system logs." type="info" showIcon />

                    {/* Button Layout Row Component */}
                    <Space size="middle">
                        <Upload beforeUpload={handleFileUpload} showUploadList={false} accept=".xls,.xlsx">
                            <Button icon={<UploadOutlined />} loading={loading} type="primary">
                                Choose Attendance Report File
                            </Button>
                        </Upload>


                        <Button
                            type="primary"
                            danger
                            onClick={handleFreezeAllocation}
                        >
                            🔒 Freeze Leave Allocation
                        </Button>
                    </Space>

                    {fileUploaded && (
                        <>
                            {/* Upload Brief Summary Stats */}
                            <div style={{ backgroundColor: "#fafafa", padding: "20px", borderRadius: "8px", border: "1px solid #f0f0f0" }}>
                                <Title level={4} style={{ marginTop: 0, marginBottom: 16 }}><InfoCircleOutlined /> Upload Summary Metrics</Title>
                                <Row gutter={16}>
                                    <Col span={6}>
                                        <Statistic title="Total Leave Rows Processed" value={summaryStats.totalRows} />
                                    </Col>
                                    <Col span={6}>
                                        <Statistic title="Auto-Resolved Pre-Approved" value={summaryStats.matchedCount} styles={{ content: { color: "#3f8600" } }} />
                                    </Col>
                                    <Col span={6}>
                                        <Statistic title="Total Discrepancies Flagged" value={issueRowsOnly.length} styles={{ content: { color: "#cf1322", fontWeight: "bold" } }} />
                                    </Col>
                                    <Col span={6}>
                                        <Statistic title="System Code Errors" value={summaryStats.invalidCodes} styles={{ content: { color: "#722ed1" } }} />
                                    </Col>
                                </Row>
                            </div>

                            {/* Single Line Per Staff Statement Sheet Summary */}
                            <Card title={<span style={{ fontWeight: "600" }}><UserOutlined /> Staff Consolidated Overview Statements</span>} size="small" style={{ borderColor: "#d9d9d9" }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px' }}>
                                    {staffSummaries.map((staff) => (
                                        <div key={staff.employee_code} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: "6px 0",
                                            borderBottom: '1px solid #f0f0f0'
                                        }}>
                                            <Text strong style={{ width: "80px" }}>{staff.employee_code}</Text>
                                            <Text style={{ width: "200px" }}>{staff.full_name}</Text>
                                            <div style={{ flex: 1 }}>
                                                <Text type="secondary">Total Sheet Leave Counted: </Text>
                                                <Tag color="blue" style={{ fontWeight: "bold" }}>{staff.total_leaves} Day(s)</Tag>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            {/* Discrepancies Table Log */}
                            <Title level={4} style={{ marginBottom: 8, marginTop: 12 }}><AlertOutlined style={{ color: "#cf1322" }} /> System Discrepancies & Flagged Action Items ({issueRowsOnly.length})</Title>
                            <Table
                                dataSource={issueRowsOnly}
                                columns={columns}
                                loading={loading}
                                pagination={{ pageSize: 10 }}
                                locale={{ emptyText: "No discrepancies or unauthorized leaves discovered in this statement file!" }}
                            />
                        </>
                    )}
                </Space>
            </Card>
        </div>
    );
}

