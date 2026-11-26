

// 'use client';

// import React, { useState, useEffect, useRef } from 'react';
// import { createClient } from '@supabase/supabase-js';

// const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
// const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// interface Employee {
//   id: string;
//   employee_code?: string;
//   full_name: string;
//   department?: string;
// }

// interface LeaveRecord {
//   id: string;
//   employee_id: string;
//   allocated_type: string;
//   leave_date: string;
//   half: string;
//   status: string;
//   department?: string | null;
// }

// export default function StaffAllocationManager() {
//   const [employees, setEmployees] = useState<Employee[]>([]);
//   const [staffLeaves, setStaffLeaves] = useState<LeaveRecord[]>([]);
  
//   // Single Searchable Bar State
//   const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
//   const [searchQuery, setSearchQuery] = useState<string>('');
//   const [isOpen, setIsOpen] = useState<boolean>(false);
//   const dropdownRef = useRef<HTMLDivElement>(null);

//   const [selectedAllocCode, setSelectedAllocCode] = useState<string>('');
//   const [leaveDate, setLeaveDate] = useState<string>('');
//   const [halfType, setHalfType] = useState<string>('1H');
//   const [submitting, setSubmitting] = useState<boolean>(false);
//   const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

//   // 1. Fetch & Sort Staff List A to Z
//   useEffect(() => {
//     async function loadData() {
//       const { data } = await supabase
//         .schema("leave_management")
//         .from("employees")
//         .select("id, employee_code, full_name, department");

//       if (data) {
//         const sortedData = [...data].sort((a, b) =>
//           a.full_name.localeCompare(b.full_name, undefined, { sensitivity: 'base' })
//         );
//         setEmployees(sortedData);
//       }
//     }
//     loadData();
//   }, []);

//   // Close dropdown menu when clicking outside
//   useEffect(() => {
//     function handleClickOutside(event: MouseEvent) {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
//         setIsOpen(false);
//       }
//     }
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   // Fetch staff leaves when selected staff changes
//   useEffect(() => {
//     if (!selectedEmp) {
//       setStaffLeaves([]);
//       return;
//     }

//     async function loadStaffLeaves() {
//       const { data } = await supabase
//         .schema("leave_management")
//         .from("leaves")
//         .select("*")
//         .eq("employee_id", selectedEmp?.id);

//       if (data) setStaffLeaves(data);
//     }

//     loadStaffLeaves();
//   }, [selectedEmp]);

//   // Filtered staff list for the combobox bar
//   const filteredEmployees = employees.filter((emp) => {
//     const query = searchQuery.toLowerCase();
//     const nameMatch = emp.full_name.toLowerCase().includes(query);
//     const codeMatch = emp.employee_code ? emp.employee_code.toLowerCase().includes(query) : false;
//     return nameMatch || codeMatch;
//   });

//   // Calculate remaining allocations
//   const getPendingAllocations = (): string[] => {
//     if (!selectedEmp) return [];

//     const year = 2026;
//     const currentMonth = 6; // June

//     const consumedKeys = new Set(
//       staffLeaves
//         .filter((l) => l.status !== 'LOP' && l.allocated_type && !l.allocated_type.startsWith('LOP'))
//         .map((l) => l.allocated_type.trim())
//     );

//     const currentMonthBatches = [
//       `casual_1H_${year}_${currentMonth}`,
//       `casual_2H_${year}_${currentMonth}`,
//       `sick_1H_${year}_${currentMonth}`,
//       `sick_2H_${year}_${currentMonth}`,
//       `earned_1H_${year}_${currentMonth}`,
//       `earned_2H_${year}_${currentMonth}`,
//     ];

//     return currentMonthBatches.filter((code) => !consumedKeys.has(code));
//   };

//   const pendingAllocations = getPendingAllocations();

//   // Auto-select pending item or fallback to LOP
//   useEffect(() => {
//     if (pendingAllocations.length > 0) {
//       setSelectedAllocCode(pendingAllocations[0]);
//     } else {
//       setSelectedAllocCode('LOP');
//     }
//   }, [selectedEmp, staffLeaves]);

//   // Submit Handler
//   const handleAllocationSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedEmp || !leaveDate) {
//       setMessage({ type: 'error', text: 'Please select staff and leave date.' });
//       return;
//     }

//     // Duplicate & Overlap Protection
//     const existingLeaveOnDate = staffLeaves.filter(
//       (l) => l.leave_date === leaveDate && l.status !== 'rejected'
//     );

//     if (existingLeaveOnDate.length > 0) {
//       const hasFullDay = existingLeaveOnDate.some((l) => !l.half || l.half === 'Full');
//       const hasSameHalf = existingLeaveOnDate.some((l) => l.half === halfType);

//       if (hasFullDay) {
//         setMessage({
//           type: 'error',
//           text: `A Full Day leave is already recorded for ${leaveDate}. Cannot add further allocations.`,
//         });
//         return;
//       }

//       if (hasSameHalf) {
//         setMessage({
//           type: 'error',
//           text: `[${halfType}] is already allocated on ${leaveDate}. Duplicate allocation blocked.`,
//         });
//         return;
//       }

//       if (halfType === 'Full' && existingLeaveOnDate.length > 0) {
//         setMessage({
//           type: 'error',
//           text: `A partial leave is already recorded on ${leaveDate}. Cannot assign a Full Day.`,
//         });
//         return;
//       }
//     }

//     setSubmitting(true);
//     setMessage(null);

//     const isLop = selectedAllocCode === 'LOP' || pendingAllocations.length === 0;
//     const targetYear = 2026;
//     const targetMonth = 6;

//     const finalAllocatedType = isLop
//       ? `LOP_${halfType}_${targetYear}_${targetMonth}`
//       : selectedAllocCode;

//     const payload = {
//       employee_id: selectedEmp.id,
//       employee_name: selectedEmp.full_name,
//       department: selectedEmp.department || null,
//       type: 'Leave',
//       reason: isLop ? 'Auto LOP Allocation' : 'Manual Admin Allocation',
//       status: isLop ? 'LOP' : 'approved',
//       leave_date: leaveDate,
//       half: halfType,
//       allocated_type: finalAllocatedType,
//       allocation_source_year: targetYear,
//       allocation_source_month: targetMonth,
//       allocation_source_type: isLop ? 'LOP' : selectedAllocCode.split('_')[0],
//       frozen: false,
//     };

//     const { error } = await supabase
//       .schema("leave_management")
//       .from("leaves")
//       .insert([payload]);

//     setSubmitting(false);

//     if (error) {
//       setMessage({ type: 'error', text: `Error: ${error.message}` });
//     } else {
//       setMessage({
//         type: 'success',
//         text: `Successfully allocated [${finalAllocatedType}] on ${leaveDate} (${halfType})!`,
//       });

//       setLeaveDate('');
//       const { data } = await supabase
//         .schema("leave_management")
//         .from("leaves")
//         .select("*")
//         .eq("employee_id", selectedEmp.id);
//       if (data) setStaffLeaves(data);
//     }
//   };

//   return (
//     <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-6">
//       <h2 className="text-xl font-bold text-slate-800">Staff Allocation & LOP Manager</h2>

//       {/* SINGLE SEARCHABLE DROPDOWN BAR */}
//       <div className="space-y-2" ref={dropdownRef}>
//         <label className="block text-xs font-semibold uppercase text-slate-600">
//           Select Staff Member
//         </label>

//         <div className="relative">
//           {/* Main Searchable Input Bar */}
//           <input
//             type="text"
//             className="w-full p-3 border rounded-lg bg-slate-50 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
//             placeholder="Type name or emp code to search..."
//             value={isOpen ? searchQuery : selectedEmp ? `${selectedEmp.full_name} (${selectedEmp.employee_code ?? 'No Code'}) - ${selectedEmp.department ?? 'No Dept'}` : searchQuery}
//             onFocus={() => {
//               setIsOpen(true);
//               setSearchQuery('');
//             }}
//             onChange={(e) => {
//               setSearchQuery(e.target.value);
//               setIsOpen(true);
//             }}
//           />

//           {/* Action Icon / Clear Button */}
//           <div className="absolute right-3 top-3 flex items-center gap-1 text-slate-400">
//             {selectedEmp && !isOpen ? (
//               <button
//                 type="button"
//                 onClick={() => {
//                   setSelectedEmp(null);
//                   setSearchQuery('');
//                   setIsOpen(true);
//                 }}
//                 className="text-xs font-bold text-slate-400 hover:text-slate-600 px-1"
//               >
//                 ✕
//               </button>
//             ) : (
//               <span className="text-xs">▼</span>
//             )}
//           </div>

//           {/* Floating Dropdown Results */}
//           {isOpen && (
//             <div className="absolute z-50 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border rounded-lg shadow-lg divide-y divide-slate-100">
//               {filteredEmployees.length > 0 ? (
//                 filteredEmployees.map((emp) => (
//                   <div
//                     key={emp.id}
//                     onClick={() => {
//                       setSelectedEmp(emp);
//                       setIsOpen(false);
//                       setSearchQuery('');
//                     }}
//                     className="p-3 hover:bg-blue-50 cursor-pointer flex justify-between items-center text-sm"
//                   >
//                     <div>
//                       <span className="font-semibold text-slate-800">{emp.full_name}</span>
//                       <span className="text-xs text-slate-500 ml-2">
//                         ({emp.employee_code ?? 'No Code'})
//                       </span>
//                     </div>
//                     <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
//                       {emp.department ?? 'No Dept'}
//                     </span>
//                   </div>
//                 ))
//               ) : (
//                 <div className="p-3 text-xs text-slate-500 text-center">No staff found</div>
//               )}
//             </div>
//           )}
//         </div>
//       </div>

//       {selectedEmp && (
//         <>
//           {/* Pending Allocation Selection */}
//           <div className="bg-slate-50 p-4 rounded-lg border space-y-3">
//             <label className="block text-xs font-bold text-slate-700 uppercase">
//               Pending Allocation Dropdown (June 2026)
//             </label>

//             <select
//               value={selectedAllocCode}
//               onChange={(e) => setSelectedAllocCode(e.target.value)}
//               className="w-full p-3 border rounded-lg text-sm font-semibold bg-white text-slate-800"
//             >
//               {pendingAllocations.length > 0 ? (
//                 pendingAllocations.map((code) => (
//                   <option key={code} value={code}>
//                     {code} — Available
//                   </option>
//                 ))
//               ) : (
//                 <option value="LOP">No Quota Remaining — Formatted LOP</option>
//               )}
//               <option value="LOP">-- Force LOP --</option>
//             </select>

//             <div className="text-xs font-medium text-slate-500">
//               Pending Allocations Remaining: <span className="font-bold text-slate-800">{pendingAllocations.length}</span>
//             </div>
//           </div>

//           {/* Form */}
//           <form onSubmit={handleAllocationSubmit} className="bg-slate-50 p-4 rounded-lg border space-y-4">
//             {message && (
//               <div
//                 className={`p-3 rounded-md text-xs font-medium ${
//                   message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
//                 }`}
//               >
//                 {message.text}
//               </div>
//             )}

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-xs font-semibold text-slate-600 mb-1">Leave Date</label>
//                 <input
//                   type="date"
//                   value={leaveDate}
//                   onChange={(e) => setLeaveDate(e.target.value)}
//                   className="w-full p-2.5 border rounded-md text-sm bg-white"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-xs font-semibold text-slate-600 mb-1">Half Day</label>
//                 <select
//                   value={halfType}
//                   onChange={(e) => setHalfType(e.target.value)}
//                   className="w-full p-2.5 border rounded-md text-sm bg-white"
//                 >
//                   <option value="1H">1H (First Half)</option>
//                   <option value="2H">2H (Second Half)</option>
//                 </select>
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={submitting}
//               className={`w-full py-2.5 font-semibold text-xs text-white rounded-md transition ${
//                 selectedAllocCode === 'LOP' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-600 hover:bg-blue-700'
//               }`}
//             >
//               {submitting
//                 ? 'Submitting...'
//                 : selectedAllocCode === 'LOP'
//                 ? `Submit as LOP_${halfType}_2026_6`
//                 : `Allocate [${selectedAllocCode}]`}
//             </button>
//           </form>
//         </>
//       )}
//     </div>
//   );
// }





'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

interface Employee {
  id: string;
  employee_code?: string;
  full_name: string;
  department?: string;
  joining_date?: string | null;
}

interface LeaveRecord {
  id: string;
  employee_id: string;
  allocated_type: string | null;
  leave_date: string | null;
  half: string | null;
  status: string | null;
  department?: string | null;
  allocation_source_year?: number | null;
  allocation_source_month?: number | null;
  allocation_source_type?: string | null;
}

interface ElCreditRecord {
  id: string;
  employee_id: string;
  credit_date: string;
  count: number;
  reason?: string | null;
}

interface PendingCheckResult {
  employeeId: string;
  fyStartYear: number;
  fyLabel: string;
  unallocatedCodes: string[];
  allocatedCodes: string[];
  joinedAfterSelectedDate: boolean;
}

function parseDateParts(dateStr: string): { year: number; month: number; day: number } {
  if (!dateStr) {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  return {
    year: y || new Date().getFullYear(),
    month: m || new Date().getMonth() + 1,
    day: d || new Date().getDate(),
  };
}

function getFinancialYearStart(year: number, month: number): number {
  return month >= 4 ? year : year - 1;
}

function isWithinFinancialYear(
  year: number,
  month: number,
  fyStartYear: number
): boolean {
  const ymRank = year * 100 + month;
  const fyStartRank = fyStartYear * 100 + 4;
  const fyEndRank = (fyStartYear + 1) * 100 + 3;
  return ymRank >= fyStartRank && ymRank <= fyEndRank;
}

// Normalizes any `sick`, `casual`, or `earned` row in `leaves` into canonical half keys (`type_1H_YYYY_M`, `type_2H_YYYY_M`)
function extractAllocatedHalfKeys(
  row: LeaveRecord,
  fallbackYear: number,
  fallbackMonth: number
): string[] {
  const rawCode = (row.allocated_type || '').trim().toLowerCase();
  const sourceType = (row.allocation_source_type || '').trim().toLowerCase();

  if (
    (row.status || '').toLowerCase() === 'lop' ||
    rawCode.startsWith('lop') ||
    sourceType === 'lop'
  ) {
    return [];
  }

  let leaveType: 'sick' | 'casual' | 'earned' | null = null;
  if (rawCode.startsWith('sick') || sourceType === 'sick') leaveType = 'sick';
  else if (rawCode.startsWith('casual') || sourceType === 'casual') leaveType = 'casual';
  else if (rawCode.startsWith('earned') || sourceType === 'earned') leaveType = 'earned';

  if (!leaveType) return [];

  const match = rawCode.match(/(\d{4})_(\d{1,2})$/);
  const year =
    Number(row.allocation_source_year) ||
    (match ? Number(match[1]) : null) ||
    (row.leave_date ? parseDateParts(row.leave_date).year : fallbackYear);

  const month =
    Number(row.allocation_source_month) ||
    (match ? Number(match[2]) : null) ||
    (row.leave_date ? parseDateParts(row.leave_date).month : fallbackMonth);

  const halfNormalized = (row.half || '').trim();
  const keys: string[] = [];

  if (rawCode.includes('_1h_') || halfNormalized === '1H') {
    keys.push(`${leaveType}_1H_${year}_${month}`);
  }
  if (rawCode.includes('_2h_') || halfNormalized === '2H') {
    keys.push(`${leaveType}_2H_${year}_${month}`);
  }
  if (rawCode.includes('_full_') || halfNormalized.toLowerCase() === 'full' || keys.length === 0) {
    keys.push(`${leaveType}_1H_${year}_${month}`);
    keys.push(`${leaveType}_2H_${year}_${month}`);
  }

  return keys;
}

// Builds a set of `YYYY_M` keys where Earned Leave was credited in `el_credits` for this employee
function getEarnedCreditMonthKeys(
  elCredits: ElCreditRecord[],
  fyStartYear: number
): Set<string> {
  const creditedMonthKeys = new Set<string>();

  for (const credit of elCredits) {
    if (!credit.credit_date || Number(credit.count) <= 0) continue;
    const { year, month } = parseDateParts(credit.credit_date);
    if (isWithinFinancialYear(year, month, fyStartYear)) {
      creditedMonthKeys.add(`${year}_${month}`);
    }
  }

  return creditedMonthKeys;
}

function checkPendingAllocationsByEmployeeId(
  employee: Employee,
  leaves: LeaveRecord[],
  elCredits: ElCreditRecord[],
  selectedDateStr: string
): PendingCheckResult {
  const { year: targetYear, month: targetMonth } = parseDateParts(selectedDateStr);
  const fyStartYear = getFinancialYearStart(targetYear, targetMonth);
  const fyLabel = `FY ${fyStartYear}-${String(fyStartYear + 1).slice(-2)}`;

  const empLeaves = leaves.filter(
    (l) => l.employee_id === employee.id && (l.status || '').toLowerCase() !== 'rejected'
  );
  const empCredits = elCredits.filter((c) => c.employee_id === employee.id);

  const joinedAfterSelectedDate = Boolean(
    employee.joining_date && selectedDateStr && selectedDateStr < employee.joining_date
  );

  const allocatedHalfKeysSet = new Set<string>();

  for (const row of empLeaves) {
    const rowYear =
      Number(row.allocation_source_year) ||
      (row.leave_date ? parseDateParts(row.leave_date).year : targetYear);
    const rowMonth =
      Number(row.allocation_source_month) ||
      (row.leave_date ? parseDateParts(row.leave_date).month : targetMonth);

    if (!isWithinFinancialYear(rowYear, rowMonth, fyStartYear)) {
      continue;
    }

    if (employee.joining_date) {
      const joinParts = parseDateParts(employee.joining_date);
      if (rowYear * 100 + rowMonth < joinParts.year * 100 + joinParts.month) {
        continue;
      }
    }

    const keys = extractAllocatedHalfKeys(row, rowYear, rowMonth);
    for (const k of keys) {
      allocatedHalfKeysSet.add(k);
    }
  }

  const hasAnyElCreditInFy = empCredits.some((c) => {
    const { year, month } = parseDateParts(c.credit_date);
    return isWithinFinancialYear(year, month, fyStartYear) && Number(c.count) > 0;
  });
  const creditedEarnedMonthKeys = getEarnedCreditMonthKeys(empCredits, fyStartYear);

  const unallocatedCodes: string[] = [];

  if (!joinedAfterSelectedDate) {
    const fyStartRank = fyStartYear * 100 + 4;
    const selectedRank = targetYear * 100 + targetMonth;
    const joinRank = employee.joining_date
      ? parseDateParts(employee.joining_date).year * 100 +
        parseDateParts(employee.joining_date).month
      : 0;

    const effectiveStartRank = Math.max(fyStartRank, joinRank || fyStartRank);

    let cursorYear = Math.floor(effectiveStartRank / 100);
    let cursorMonth = effectiveStartRank % 100;

    while (cursorYear * 100 + cursorMonth <= selectedRank) {
      const monthKey = `${cursorYear}_${cursorMonth}`;

      const candidates = [
        `sick_1H_${cursorYear}_${cursorMonth}`,
        `sick_2H_${cursorYear}_${cursorMonth}`,
        `casual_1H_${cursorYear}_${cursorMonth}`,
        `casual_2H_${cursorYear}_${cursorMonth}`,
      ];

      // Include Earned Leave if `el_credits` has a credit for this month, or if `el_credits` isn't used for this employee
      const includeEarnedForMonth = hasAnyElCreditInFy
        ? creditedEarnedMonthKeys.has(monthKey)
        : true;

      if (includeEarnedForMonth) {
        candidates.push(
          `earned_1H_${cursorYear}_${cursorMonth}`,
          `earned_2H_${cursorYear}_${cursorMonth}`
        );
      }

      for (const batchCode of candidates) {
        if (!allocatedHalfKeysSet.has(batchCode)) {
          unallocatedCodes.push(batchCode);
        }
      }

      cursorMonth += 1;
      if (cursorMonth > 12) {
        cursorMonth = 1;
        cursorYear += 1;
      }
    }
  }

  return {
    employeeId: employee.id,
    fyStartYear,
    fyLabel,
    unallocatedCodes,
    allocatedCodes: Array.from(allocatedHalfKeysSet),
    joinedAfterSelectedDate,
  };
}

function hasDateConflict(
  existingLeaves: LeaveRecord[],
  targetDate: string,
  requestedHalves: Array<'1H' | '2H'>
): string | null {
  const sameDayLeaves = existingLeaves.filter(
    (l) => l.leave_date === targetDate && (l.status || '').toLowerCase() !== 'rejected'
  );

  if (sameDayLeaves.length === 0) return null;

  const hasFullDay = sameDayLeaves.some((l) => !l.half || l.half === 'Full');
  if (hasFullDay) {
    return `Full Day leave already exists on ${targetDate}.`;
  }

  for (const h of requestedHalves) {
    const hasSameHalf = sameDayLeaves.some((l) => l.half === h);
    if (hasSameHalf) {
      return `[${h}] is already allocated on ${targetDate}.`;
    }
  }

  return null;
}

function buildPayloadForHalf(
  employee: Employee,
  leaveDate: string,
  half: '1H' | '2H',
  selectedCode: string,
  targetYear: number,
  targetMonthNum: number
) {
  if (selectedCode === 'LOP') {
    const mm = String(targetMonthNum).padStart(2, '0');
    return {
      employee_id: employee.id,
      employee_name: employee.full_name,
      department: employee.department || null,
      type: 'Leave',
      reason: 'Auto LOP Allocation',
      status: 'LOP',
      leave_date: leaveDate,
      half,
      allocated_type: `lop_${targetYear}_${mm}`,
      allocation_source_year: targetYear,
      allocation_source_month: targetMonthNum,
      allocation_source_type: 'lop',
      frozen: false,
    };
  }

  const [leaveType, , srcYearStr, srcMonthStr] = selectedCode.split('_');
  const srcYear = Number(srcYearStr) || targetYear;
  const srcMonth = Number(srcMonthStr) || targetMonthNum;
  const mm = String(srcMonth).padStart(2, '0');

  return {
    employee_id: employee.id,
    employee_name: employee.full_name,
    department: employee.department || null,
    type: 'Leave',
    reason: 'Manual Admin Allocation',
    status: 'approved',
    leave_date: leaveDate,
    half,
    allocated_type: `${leaveType}_allocated_${srcYear}_${mm}`,
    allocation_source_year: srcYear,
    allocation_source_month: srcMonth,
    allocation_source_type: leaveType,
    frozen: false,
  };
}

export default function StaffAllocationManager() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [staffLeaves, setStaffLeaves] = useState<LeaveRecord[]>([]);
  const [staffElCredits, setStaffElCredits] = useState<ElCreditRecord[]>([]);
  const [loadingLeaves, setLoadingLeaves] = useState<boolean>(false);

  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [leaveDate, setLeaveDate] = useState<string>('');
  const [isFullDay, setIsFullDay] = useState<boolean>(false);
  const [isHalfDay, setIsHalfDay] = useState<boolean>(true);
  const [halfSlot, setHalfSlot] = useState<'1H' | '2H'>('1H');

  const [selectedAlloc1H, setSelectedAlloc1H] = useState<string>('LOP');
  const [selectedAlloc2H, setSelectedAlloc2H] = useState<string>('LOP');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { year: targetYear, month: targetMonthNum } = parseDateParts(leaveDate);

  useEffect(() => {
    async function loadEmployees() {
      const { data } = await supabase
        .schema('leave_management')
        .from('employees')
        .select('id, employee_code, full_name, department, joining_date');

      if (data) {
        const sortedData = [...data].sort((a, b) =>
          a.full_name.localeCompare(b.full_name, undefined, { sensitivity: 'base' })
        );
        setEmployees(sortedData);
      }
    }
    loadEmployees();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchEmployeeLeaveData = useCallback(
    async (
      employeeId: string
    ): Promise<{ leaves: LeaveRecord[]; elCredits: ElCreditRecord[] }> => {
      setLoadingLeaves(true);

      const [leavesRes, creditsRes] = await Promise.all([
        supabase
          .schema('leave_management')
          .from('leaves')
          .select(
            'id, employee_id, allocated_type, leave_date, half, status, department, allocation_source_year, allocation_source_month, allocation_source_type'
          )
          .eq('employee_id', employeeId)
          .neq('status', 'rejected'),
        supabase
          .schema('leave_management')
          .from('el_credits')
          .select('id, employee_id, credit_date, count, reason')
          .eq('employee_id', employeeId),
      ]);

      setLoadingLeaves(false);

      const nextLeaves = !leavesRes.error && leavesRes.data ? leavesRes.data : [];
      const nextCredits = !creditsRes.error && creditsRes.data ? creditsRes.data : [];

      setStaffLeaves(nextLeaves);
      setStaffElCredits(nextCredits);

      return { leaves: nextLeaves, elCredits: nextCredits };
    },
    []
  );

  useEffect(() => {
    if (!selectedEmp) {
      setStaffLeaves([]);
      setStaffElCredits([]);
      return;
    }
    fetchEmployeeLeaveData(selectedEmp.id);
  }, [selectedEmp, fetchEmployeeLeaveData]);

  const filteredEmployees = employees.filter((emp) => {
    const query = searchQuery.toLowerCase();
    const nameMatch = emp.full_name.toLowerCase().includes(query);
    const codeMatch = emp.employee_code ? emp.employee_code.toLowerCase().includes(query) : false;
    return nameMatch || codeMatch;
  });

  const pendingCheck: PendingCheckResult = selectedEmp
    ? checkPendingAllocationsByEmployeeId(selectedEmp, staffLeaves, staffElCredits, leaveDate)
    : {
        employeeId: '',
        fyStartYear: getFinancialYearStart(targetYear, targetMonthNum),
        fyLabel: `FY ${getFinancialYearStart(targetYear, targetMonthNum)}-${String(
          getFinancialYearStart(targetYear, targetMonthNum) + 1
        ).slice(-2)}`,
        unallocatedCodes: [],
        allocatedCodes: [],
        joinedAfterSelectedDate: false,
      };

  const pendingAllocations = pendingCheck.unallocatedCodes;

  useEffect(() => {
    if (pendingCheck.joinedAfterSelectedDate || pendingAllocations.length === 0) {
      setSelectedAlloc1H('LOP');
      setSelectedAlloc2H('LOP');
      return;
    }

    const firstCode = pendingAllocations.includes(selectedAlloc1H)
      ? selectedAlloc1H
      : pendingAllocations[0];

    setSelectedAlloc1H(firstCode);

    const remainingForSecond = pendingAllocations.filter((c) => c !== firstCode);
    if (remainingForSecond.length === 0) {
      setSelectedAlloc2H('LOP');
    } else if (selectedAlloc2H !== 'LOP' && remainingForSecond.includes(selectedAlloc2H)) {
      setSelectedAlloc2H(selectedAlloc2H);
    } else {
      setSelectedAlloc2H(remainingForSecond[0]);
    }
  }, [selectedEmp, staffLeaves, staffElCredits, leaveDate, pendingCheck.joinedAfterSelectedDate]);

  const handleFullDayToggle = (checked: boolean) => {
    setIsFullDay(checked);
    setIsHalfDay(!checked);
  };

  const handleHalfDayToggle = (checked: boolean) => {
    setIsHalfDay(checked);
    setIsFullDay(!checked);
  };

  const handleSelect1HChange = (next1H: string) => {
    setSelectedAlloc1H(next1H);
    if (isFullDay && next1H !== 'LOP' && next1H === selectedAlloc2H) {
      const nextAvailable = pendingAllocations.find((c) => c !== next1H);
      setSelectedAlloc2H(nextAvailable || 'LOP');
    }
  };

  const handleAllocationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!selectedEmp || !leaveDate) {
      setMessage({ type: 'error', text: 'Please select staff and leave date.' });
      return;
    }

    if (selectedEmp.joining_date && leaveDate < selectedEmp.joining_date) {
      setMessage({
        type: 'error',
        text: `Cannot allocate leave on ${leaveDate}. Staff joined on ${selectedEmp.joining_date}.`,
      });
      return;
    }

    const latestData = await fetchEmployeeLeaveData(selectedEmp.id);
    const latestCheck = checkPendingAllocationsByEmployeeId(
      selectedEmp,
      latestData.leaves,
      latestData.elCredits,
      leaveDate
    );

    const requestedHalves: Array<'1H' | '2H'> = isFullDay ? ['1H', '2H'] : [halfSlot];
    const conflict = hasDateConflict(latestData.leaves, leaveDate, requestedHalves);
    if (conflict) {
      setMessage({ type: 'error', text: conflict });
      return;
    }

    const payloads: any[] = [];

    if (isFullDay) {
      const code1H =
        selectedAlloc1H !== 'LOP' && latestCheck.unallocatedCodes.includes(selectedAlloc1H)
          ? selectedAlloc1H
          : 'LOP';

      const code2H =
        selectedAlloc2H !== 'LOP' &&
        selectedAlloc2H !== code1H &&
        latestCheck.unallocatedCodes.includes(selectedAlloc2H)
          ? selectedAlloc2H
          : 'LOP';

      payloads.push(
        buildPayloadForHalf(selectedEmp, leaveDate, '1H', code1H, targetYear, targetMonthNum),
        buildPayloadForHalf(selectedEmp, leaveDate, '2H', code2H, targetYear, targetMonthNum)
      );
    } else {
      const activeCode = halfSlot === '1H' ? selectedAlloc1H : selectedAlloc2H;
      const validCode =
        activeCode !== 'LOP' && latestCheck.unallocatedCodes.includes(activeCode)
          ? activeCode
          : 'LOP';

      payloads.push(
        buildPayloadForHalf(selectedEmp, leaveDate, halfSlot, validCode, targetYear, targetMonthNum)
      );
    }

    setSubmitting(true);

    const { error } = await supabase
      .schema('leave_management')
      .from('leaves')
      .insert(payloads);

    setSubmitting(false);

    if (error) {
      setMessage({ type: 'error', text: `Error: ${error.message}` });
      return;
    }

    const summary = payloads.map((p) => `${p.half}: ${p.allocated_type}`).join(' | ');
    setMessage({
      type: 'success',
      text: `Successfully allocated [${summary}] on ${leaveDate}!`,
    });

    setLeaveDate('');
    await fetchEmployeeLeaveData(selectedEmp.id);
  };

  const optionsFor2H = isFullDay
    ? pendingAllocations.filter((code) => code !== selectedAlloc1H)
    : pendingAllocations;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Staff Allocation & LOP Manager</h2>

      <div className="space-y-2" ref={dropdownRef}>
        <label className="block text-xs font-semibold uppercase text-slate-600">
          1. Select Staff Member
        </label>

        <div className="relative">
          <input
            type="text"
            className="w-full p-3 border rounded-lg bg-slate-50 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
            placeholder="Type name or emp code to search..."
            value={
              isOpen
                ? searchQuery
                : selectedEmp
                ? `${selectedEmp.full_name} (${selectedEmp.employee_code ?? 'No Code'}) - ${
                    selectedEmp.department ?? 'No Dept'
                  }`
                : searchQuery
            }
            onFocus={() => {
              setIsOpen(true);
              setSearchQuery('');
            }}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsOpen(true);
            }}
          />

          <div className="absolute right-3 top-3 flex items-center gap-1 text-slate-400">
            {selectedEmp && !isOpen ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedEmp(null);
                  setStaffLeaves([]);
                  setStaffElCredits([]);
                  setSearchQuery('');
                  setIsOpen(true);
                }}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 px-1"
              >
                ✕
              </button>
            ) : (
              <span className="text-xs">▼</span>
            )}
          </div>

          {isOpen && (
            <div className="absolute z-50 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border rounded-lg shadow-lg divide-y divide-slate-100">
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    onClick={() => {
                      setSelectedEmp(emp);
                      setMessage(null);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className="p-3 hover:bg-blue-50 cursor-pointer flex justify-between items-center text-sm"
                  >
                    <div>
                      <span className="font-semibold text-slate-800">{emp.full_name}</span>
                      <span className="text-xs text-slate-500 ml-2">
                        ({emp.employee_code ?? 'No Code'})
                      </span>
                    </div>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {emp.department ?? 'No Dept'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-3 text-xs text-slate-500 text-center">No staff found</div>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedEmp && (
        <form onSubmit={handleAllocationSubmit} className="space-y-6">
          {message && (
            <div
              className={`p-3 rounded-md text-xs font-medium ${
                message.type === 'success'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {message.text}
            </div>
          )}

          <div className="bg-slate-50 p-4 rounded-lg border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase text-slate-700">
                2. Select Date & Leave Duration
              </span>
              <span className="text-xs font-medium text-slate-600">
                Joining Date:{' '}
                <strong className="text-slate-800">
                  {selectedEmp.joining_date ?? 'Not Recorded'}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Select Leave Date (Any Date in Financial Year)
                </label>
                <input
                  type="date"
                  value={leaveDate}
                  onChange={(e) => setLeaveDate(e.target.value)}
                  className="w-full p-2.5 border rounded-md text-sm bg-white"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600">
                  Day Duration Tick Mark
                </label>

                <div className="flex items-center gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFullDay}
                      onChange={(e) => handleFullDayToggle(e.target.checked)}
                      className="w-4 h-4 accent-blue-600 rounded"
                    />
                    Full Day (1H & 2H)
                  </label>

                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isHalfDay}
                      onChange={(e) => handleHalfDayToggle(e.target.checked)}
                      className="w-4 h-4 accent-blue-600 rounded"
                    />
                    Half Day (1H or 2H)
                  </label>
                </div>

                {isHalfDay && !isFullDay && (
                  <div className="pt-1">
                    <select
                      value={halfSlot}
                      onChange={(e) => setHalfSlot(e.target.value as '1H' | '2H')}
                      className="w-full p-2 border rounded-md text-sm bg-white font-medium text-slate-800"
                    >
                      <option value="1H">1H (First Half)</option>
                      <option value="2H">2H (Second Half)</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-lg border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                3. Unallocated Sick / Casual / Earned ({pendingCheck.fyLabel} • Apr–Mar)
              </label>
              <span className="text-xs font-medium text-slate-500">
                Available:{' '}
                <strong className="text-slate-800">{pendingAllocations.length}</strong>
              </span>
            </div>

            {loadingLeaves ? (
              <div className="text-xs text-blue-600 font-medium">
                Checking leaves and earned leave credits for employee ID...
              </div>
            ) : pendingCheck.joinedAfterSelectedDate ? (
              <div className="p-2.5 rounded bg-amber-100 text-amber-900 text-xs font-medium">
                Selected date ({leaveDate}) is before joining date ({selectedEmp.joining_date}).
              </div>
            ) : null}

            {isFullDay ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    1H (First Half) Allocation
                  </label>
                  <select
                    value={selectedAlloc1H}
                    onChange={(e) => handleSelect1HChange(e.target.value)}
                    disabled={loadingLeaves || pendingCheck.joinedAfterSelectedDate}
                    className="w-full p-2.5 border rounded-lg text-sm font-semibold bg-white text-slate-800"
                  >
                    {pendingAllocations.length > 0 ? (
                      pendingAllocations.map((code) => (
                        <option key={code} value={code}>
                          {code} — Not Allocated
                        </option>
                      ))
                    ) : (
                      <option value="LOP">All Leave Quotas Allocated — LOP</option>
                    )}
                    <option value="LOP">-- Force LOP (1H) --</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    2H (Second Half) Allocation
                  </label>
                  <select
                    value={selectedAlloc2H}
                    onChange={(e) => setSelectedAlloc2H(e.target.value)}
                    disabled={loadingLeaves || pendingCheck.joinedAfterSelectedDate}
                    className="w-full p-2.5 border rounded-lg text-sm font-semibold bg-white text-slate-800"
                  >
                    {optionsFor2H.length > 0 ? (
                      optionsFor2H.map((code) => (
                        <option key={code} value={code}>
                          {code} — Not Allocated
                        </option>
                      ))
                    ) : (
                      <option value="LOP">No Remaining Leave Quota — LOP</option>
                    )}
                    <option value="LOP">-- Force LOP (2H) --</option>
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {halfSlot === '1H' ? '1H (First Half)' : '2H (Second Half)'} Allocation
                </label>
                <select
                  value={halfSlot === '1H' ? selectedAlloc1H : selectedAlloc2H}
                  onChange={(e) =>
                    halfSlot === '1H'
                      ? setSelectedAlloc1H(e.target.value)
                      : setSelectedAlloc2H(e.target.value)
                  }
                  disabled={loadingLeaves || pendingCheck.joinedAfterSelectedDate}
                  className="w-full p-3 border rounded-lg text-sm font-semibold bg-white text-slate-800"
                >
                  {pendingAllocations.length > 0 ? (
                    pendingAllocations.map((code) => (
                      <option key={code} value={code}>
                        {code} — Not Allocated
                      </option>
                    ))
                  ) : (
                    <option value="LOP">All Leave Quotas Allocated — LOP</option>
                  )}
                  <option value="LOP">-- Force LOP ({halfSlot}) --</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || loadingLeaves || pendingCheck.joinedAfterSelectedDate}
              className="w-full py-2.5 font-semibold text-xs text-white rounded-md transition bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting
                ? 'Submitting...'
                : isFullDay
                ? `Allocate Full Day (1H: ${selectedAlloc1H} | 2H: ${selectedAlloc2H})`
                : `Allocate ${halfSlot} (${halfSlot === '1H' ? selectedAlloc1H : selectedAlloc2H})`}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}