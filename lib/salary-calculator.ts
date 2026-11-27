













// // lib/salary-calculator.ts

// export interface SalaryStructure {
//   stage_name: string;
//   base_salary: number;
//   effective_from: string;
//   effective_to?: string | null;
// }

// export interface EmployeeSalaryData {
//   id: string;
//   employee_code: string;
//   full_name?: string;
//   retention_amount?: number;
//   salary_structures?: SalaryStructure[];
// }

// export interface ComputedSalaryResult {
//   employeeCode: string;
//   activeStage: string;
//   baseSalary: number;
//   perDayRate: number;
//   hourlyRate: number;
//   lopDays: number;
//   lopDeduction: number;
//   retainedAmount: number;
//   overtimeHours: number;
//   overtimePay: number;
//   shortageHours: number;
//   shortageDeduction: number;
//   netPayable: number;
// }

// export function calculateSalary(
//   emp: EmployeeSalaryData,
//   params: {
//     targetDate: string; // 'YYYY-MM-DD'
//     lopDays?: number;   // Pure LOP days
//     overtimeHours?: number;
//     shortageHours?: number;
//   }
// ): ComputedSalaryResult {
//   const { targetDate, lopDays = 0, overtimeHours = 0, shortageHours = 0 } = params;
//   const target = new Date(targetDate);

//   // 1. Fetch current active base salary from active structure
//   const activeStructure = (emp.salary_structures || [])
//     .filter((s) => {
//       const from = new Date(s.effective_from);
//       const to = s.effective_to ? new Date(s.effective_to) : null;
//       return target >= from && (!to || target <= to);
//     })
//     .sort((a, b) => new Date(b.effective_from).getTime() - new Date(a.effective_from).getTime())[0];

//   const baseSalary = activeStructure ? Number(activeStructure.base_salary) : 0;
//   const activeStage = activeStructure ? activeStructure.stage_name : 'No Active Salary';

//   // 2. Rates (30 days/month, 8 hours/day = 240 hours/month)
//   const perDayRate = baseSalary / 30;
//   const hourlyRate = baseSalary / 240;

//   // 3. Deductions & Additions
//   const lopDeduction = Number((perDayRate * lopDays).toFixed(2));

//   // Overtime pay (+) & Shortage deduction (-)
//   const overtimePay = Number((overtimeHours * hourlyRate).toFixed(2));
//   const shortageDeduction = Number((shortageHours * hourlyRate).toFixed(2));

//   // Only apply retention deduction if employee is NOT in probation
//   const isProbation = activeStage === 'Probation';
//   const retainedAmount = isProbation ? 0 : Number((emp.retention_amount || 0).toFixed(2));

//   // 4. Net Payable Calculation
//   // Net = Base + Overtime - Shortage - LOP - Retention
//   const rawNetPayable = baseSalary + overtimePay - shortageDeduction - lopDeduction - retainedAmount;
//   const netPayable = Math.max(0, Number(rawNetPayable.toFixed(2)));

//   return {
//     employeeCode: emp.employee_code,
//     activeStage,
//     baseSalary: Number(baseSalary.toFixed(2)),
//     perDayRate: Number(perDayRate.toFixed(2)),
//     hourlyRate: Number(hourlyRate.toFixed(2)),
//     lopDays,
//     lopDeduction,
//     retainedAmount,
//     overtimeHours: Number(overtimeHours.toFixed(2)),
//     overtimePay,
//     shortageHours: Number(shortageHours.toFixed(2)),
//     shortageDeduction,
//     netPayable,
//   };
// }












// lib/salary-calculator.ts

export interface SalaryStructure {
  stage_name: string;
  base_salary: number;
  effective_from: string;
  effective_to?: string | null;
}

export interface EmployeeSalaryData {
  id: string;
  employee_code: string;
  full_name?: string;
  joining_date?: string | null;
  probation_end_date?: string | null;
  retention_amount?: number;
  salary_structures?: SalaryStructure[];
}

export interface ComputedSalaryResult {
  employeeCode: string;
  activeStage: string;
  baseSalary: number;
  perDayRate: number;
  hourlyRate: number;
  lopDays: number;
  lopDeduction: number;
  retainedAmount: number;
  overtimeHours: number;
  overtimePay: number;
  shortageHours: number;
  shortageDeduction: number;
  netPayable: number;
}

// Safely convert a date into YYYY-MM-DD
function normalizeDate(date: string): string | null {
  if (!date) return null;

  const match = String(date).match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) return `${match[1]}-${match[2]}-${match[3]}`;

  return null;
}

export function calculateSalary(
  emp: EmployeeSalaryData,
  params: {
    targetDate: string;
    lopDays?: number;
    overtimeHours?: number;
    shortageHours?: number;
  }
): ComputedSalaryResult {

  const {
    targetDate,
    lopDays = 0,
    overtimeHours = 0,
    shortageHours = 0,
  } = params;

  const target = normalizeDate(targetDate);

  // 1. Find active salary structure
  const activeStructure = (emp.salary_structures || [])
    .filter((s) => {
      const from = normalizeDate(s.effective_from);
      const to = s.effective_to
        ? normalizeDate(s.effective_to)
        : null;

      return (
        from !== null &&
        target !== null &&
        target >= from &&
        (!to || target <= to)
      );
    })
    .sort((a, b) =>
      String(b.effective_from).localeCompare(
        String(a.effective_from)
      )
    )[0];

  const baseSalary = activeStructure
    ? Number(activeStructure.base_salary) || 0
    : 0;

  const activeStage = activeStructure
    ? activeStructure.stage_name
    : 'No Active Salary';

  // 2. Calculate rates
  const perDayRate = baseSalary / 30;
  const hourlyRate = baseSalary / 240;

  // 3. LOP deduction
  const lopDeduction = Number(
    (perDayRate * lopDays).toFixed(2)
  );

  // 4. Overtime and shortage
  const overtimePay = Number(
    (overtimeHours * hourlyRate).toFixed(2)
  );

  const shortageDeduction = Number(
    (shortageHours * hourlyRate).toFixed(2)
  );

 // ==================================================
// 5. RETENTION ELIGIBILITY CHECK
// ==================================================

const joiningDate = normalizeDate(
    emp.joining_date || ''
);

const probationEndDate = normalizeDate(
    emp.probation_end_date || ''
);

// Employee must have joined
const hasJoined =
    !!joiningDate &&
    !!target &&
    target.substring(0, 7) >= joiningDate.substring(0, 7);

// Retention starts from the month AFTER probation ends
const probationCompleted =
    !!probationEndDate &&
    !!target &&
    target.substring(0, 7) >
        probationEndDate.substring(0, 7);

const canApplyRetention =
    hasJoined &&
    probationCompleted &&
    !!activeStructure;

const retainedAmount = canApplyRetention
    ? Number((Number(emp.retention_amount) || 0).toFixed(2))
    : 0;

  // ==================================================
  // 6. FINAL NET PAYABLE
  // ==================================================

  const rawNetPayable =
    baseSalary +
    overtimePay -
    shortageDeduction -
    lopDeduction -
    retainedAmount;

const netPayable = Math.max(
  0,
  Math.round(rawNetPayable)
);

  return {
    employeeCode: emp.employee_code,
    activeStage,
    baseSalary: Number(baseSalary.toFixed(2)),
    perDayRate: Number(perDayRate.toFixed(2)),
    hourlyRate: Number(hourlyRate.toFixed(2)),
    lopDays,
    lopDeduction,
    retainedAmount,
    overtimeHours: Number(overtimeHours.toFixed(2)),
    overtimePay,
    shortageHours: Number(shortageHours.toFixed(2)),
    shortageDeduction,
    netPayable,
  };
}
