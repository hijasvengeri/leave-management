
// "use client";

// import { useEffect, useMemo, useState } from "react";
// import {
//   Card,
//   Row,
//   Col,
//   Select,
//   Table,
//   Button,
//   Tag,
//   Input,
//   Space,
//   Typography,
//   message,
//   Alert,
//   Modal,
//   Spin,
// } from "antd";
// import {
//   SaveOutlined,
//   ReloadOutlined,
//   SafetyOutlined,
// } from "@ant-design/icons";
// import { supabase } from "@/lib/supabase";
// import dayjs from "dayjs";

// const { Title, Text } = Typography;

// const FINANCIAL_MONTHS = [
//   { name: "APR", index: 3 },
//   { name: "MAY", index: 4 },
//   { name: "JUN", index: 5 },
//   { name: "JUL", index: 6 },
//   { name: "AUG", index: 7 },
//   { name: "SEP", index: 8 },
//   { name: "OCT", index: 9 },
//   { name: "NOV", index: 10 },
//   { name: "DEC", index: 11 },
//   { name: "JAN", index: 0 },
//   { name: "FEB", index: 1 },
//   { name: "MAR", index: 2 },
// ];

// const getCurrentFY = () =>
//   dayjs().month() >= 3 ? dayjs().year() : dayjs().year() - 1;

// const getFYLabel = (year: number) =>
//   `${year}-${String(year + 1).slice(-2)}`;

// const getFYStart = (date: string) => {
//   const d = dayjs(date);
//   return d.month() >= 3 ? d.year() : d.year() - 1;
// };

// const getSourceMonthName = (month: number) =>
//   FINANCIAL_MONTHS.find((m) => m.index === month)?.name ?? "";

// const allocationOptions = [
//   { label: "Casual Leave (CL)", value: "casual" },
//   { label: "Sick Leave (SL)", value: "sick" },
//   { label: "Earned Leave (EL)", value: "earned" },
//   { label: "Loss of Pay (LOP)", value: "lop" },
//   { label: "Unallocated", value: "none" },
// ];

// type AllocationType = "casual" | "sick" | "earned" | "lop" | "none";

// type LeaveRow = {
//   id: string;
//   employee_id: string;
//   employee_name: string;
//   department: string;
//   employee_code?: string;
//   leave_date: string;
//   half: string;
//   status: string;
//   type?: string;
//   allocated_type: string | null;
//   allocation_source_type: string | null;
//   allocation_source_year: number | null;
//   allocation_source_month: number | null;
//   frozen: boolean | null;
// };

// type DraftAllocation = {
//   type: AllocationType;
//   year: number;
//   month: number;
// };

// const getAllocationType = (row: LeaveRow): AllocationType => {
//   const source = String(row.allocation_source_type || "").toLowerCase();

//   if (source === "casual") return "casual";
//   if (source === "sick") return "sick";
//   if (source === "earned") return "earned";
//   if (source === "lop") return "lop";

//   const allocated = String(row.allocated_type || "").toLowerCase();

//   if (allocated.startsWith("casual")) return "casual";
//   if (allocated.startsWith("sick")) return "sick";
//   if (allocated.startsWith("earned")) return "earned";
//   if (allocated.startsWith("lop")) return "lop";

//   return "none";
// };

// const makeAllocationCode = (
//   type: AllocationType,
//   year: number,
//   month: number
// ): string | null => {
//   const monthString = String(month + 1).padStart(2, "0");

//   if (type === "none") return null;

//   if (type === "casual") {
//     return `casual_allocated_${year}_${monthString}`;
//   }

//   if (type === "sick") {
//     return `sick_allocated_${year}_${monthString}`;
//   }

//   if (type === "earned") {
//     return `earned_${year}_${monthString}`;
//   }

//   return `lop_${year}_${monthString}`;
// };

// export default function ManualAllocationPage() {
//   const [employees, setEmployees] = useState<any[]>([]);
//   const [selectedEmployee, setSelectedEmployee] = useState<string | undefined>();
//   const [leaves, setLeaves] = useState<LeaveRow[]>([]);
//   const [drafts, setDrafts] = useState<Record<string, DraftAllocation>>({});

//   const [loadingEmployees, setLoadingEmployees] = useState(false);
//   const [loadingLeaves, setLoadingLeaves] = useState(false);
//   const [savingId, setSavingId] = useState<string | null>(null);

//   const [selectedFY, setSelectedFY] = useState(getCurrentFY());
//   const [statusFilter, setStatusFilter] = useState<string>("ALL");
//   const [searchText, setSearchText] = useState("");

//   // ------------------------------------------------
//   // LOAD EMPLOYEES
//   // ------------------------------------------------

//   const loadEmployees = async () => {
//     setLoadingEmployees(true);

//     try {
//       const { data, error } = await supabase
//         .schema("leave_management")
//       .from("employees")
//       .select("id, employee_code, full_name, department")
//       .order("full_name", { ascending: true });

//       if (error) throw error;

//       setEmployees(data || []);
//     } catch (err: any) {
//       message.error(err.message || "Unable to load employees");
//     } finally {
//       setLoadingEmployees(false);
//     }
//   };

//   useEffect(() => {
//     loadEmployees();
//   }, []);

//   // ------------------------------------------------
//   // LOAD LEAVES FOR SELECTED EMPLOYEE
//   // ------------------------------------------------

//   const loadLeaves = async (employeeId: string) => {
//     setLoadingLeaves(true);
//     setLeaves([]);
//     setDrafts({});

//     try {
//       const { data, error } = await supabase
//         .schema("leave_management")
//         .from("leaves")
//         .select("*")
//         .eq("employee_id", employeeId)
//         .order("leave_date", { ascending: false })
//         .order("half", { ascending: true });

//       if (error) throw error;

//       const rows = (data || []) as LeaveRow[];

//       setLeaves(rows);

//       const initialDrafts: Record<string, DraftAllocation> = {};

//       rows.forEach((row) => {
//         const sourceMonth =
//           row.allocation_source_month != null
//             ? Number(row.allocation_source_month) - 1
//             : dayjs(row.leave_date).month();

//         const sourceYear =
//           row.allocation_source_year != null
//             ? Number(row.allocation_source_year)
//             : dayjs(row.leave_date).year();

//         initialDrafts[row.id] = {
//           type: getAllocationType(row),
//           year: sourceYear,
//           month: sourceMonth,
//         };
//       });

//       setDrafts(initialDrafts);
//     } catch (err: any) {
//       message.error(err.message || "Unable to load leave records");
//     } finally {
//       setLoadingLeaves(false);
//     }
//   };

//   // ------------------------------------------------
//   // EMPLOYEE SELECTION
//   // ------------------------------------------------

//   const handleEmployeeChange = (employeeId: string) => {
//     setSelectedEmployee(employeeId);
//     setStatusFilter("ALL");
//     setSearchText("");
//     loadLeaves(employeeId);
//   };

//   // ------------------------------------------------
//   // DRAFT CHANGE HANDLER
//   // ------------------------------------------------

//   const updateDraft = (
//     leaveId: string,
//     field: keyof DraftAllocation,
//     value: any
//   ) => {
//     setDrafts((prev) => ({
//       ...prev,
//       [leaveId]: {
//         ...prev[leaveId],
//         [field]: value,
//       },
//     }));
//   };

//   // ------------------------------------------------
//   // SAVE SINGLE ALLOCATION
//   //
//   // IMPORTANT:
//   // Only allocation-related columns are updated.
//   // No leave rows are inserted or deleted.
//   // ------------------------------------------------

//   const saveAllocation = async (row: LeaveRow) => {
//     const draft = drafts[row.id];

//     if (!draft) return;

//     const allocationCode = makeAllocationCode(
//       draft.type,
//       draft.year,
//       draft.month
//     );

//     const sourceType = draft.type === "none" ? null : draft.type;

//     const sourceYear = draft.type === "none" ? null : draft.year;

//     const sourceMonth =
//       draft.type === "none" ? null : draft.month + 1;

//     Modal.confirm({
//       title: "Confirm Manual Allocation",
//       content: (
//         <div>
//           <p>
//             Are you sure you want to change the allocation for:
//           </p>
//           <p>
//             <b>{row.employee_name}</b>
//           </p>
//           <p>
//             Leave date: <b>{dayjs(row.leave_date).format("DD-MM-YYYY")}</b>
//           </p>
//           <p>
//             Half: <b>{row.half}</b>
//           </p>
//           <p>
//             New allocation: <b>{draft.type.toUpperCase()}</b>
//           </p>
//           {draft.type !== "none" && (
//             <p>
//               Source: <b>{getSourceMonthName(draft.month)} {draft.year}</b>
//             </p>
//           )}
//           <Alert
//             type="warning"
//             showIcon
//             title="Only allocation fields will be updated. The leave record itself will not be deleted or recreated."
//           />
//         </div>
//       ),
//       okText: "Save Allocation",
//       cancelText: "Cancel",
//       onOk: async () => {
//         setSavingId(row.id);

//         try {
//           // Updating only allocation columns.
//           // No DELETE, INSERT, or other leave modification.
//           const { data, error } = await supabase
//             .schema("leave_management")
//             .from("leaves")
//             .update({
//               allocated_type: allocationCode,
//               allocation_source_type: sourceType,
//               allocation_source_year: sourceYear,
//               allocation_source_month: sourceMonth,
//             })
//             .eq("id", row.id)
//             .select("id");

//           if (error) throw error;

//           // Verify the selected record was updated.
//           if (!data || data.length !== 1) {
//             throw new Error(
//               "No leave record was updated. Please refresh and try again."
//             );
//           }

//           message.success("Allocation updated successfully.");

//           // Reload the selected employee's records.
//           await loadLeaves(row.employee_id);
//         } catch (err: any) {
//           message.error(err.message || "Failed to save allocation");
//         } finally {
//           setSavingId(null);
//         }
//       },
//     });
//   };

//   // ------------------------------------------------
//   // FILTER LEAVE RECORDS
//   // ------------------------------------------------

//   const filteredLeaves = useMemo(() => {
//     return leaves.filter((row) => {
//       // Financial year based on leave date
//       if (getFYStart(row.leave_date) !== selectedFY) {
//         return false;
//       }

//       // Status filter
//       if (statusFilter !== "ALL" && row.status !== statusFilter) {
//         return false;
//       }

//       // Search
//       if (searchText.trim()) {
//         const q = searchText.toLowerCase();

//         const matches =
//           String(row.employee_name || "").toLowerCase().includes(q) ||
//           String(row.employee_code || "").toLowerCase().includes(q) ||
//           String(row.leave_date || "").includes(q) ||
//           String(row.allocated_type || "").toLowerCase().includes(q);

//         if (!matches) return false;
//       }

//       return true;
//     });
//   }, [leaves, selectedFY, statusFilter, searchText]);

//   // ------------------------------------------------
//   // TABLE
//   // ------------------------------------------------

//   const columns: any[] = [
//     {
//       title: "Leave Date",
//       dataIndex: "leave_date",
//       width: 115,
//       fixed: "left",
//       render: (value: string) => dayjs(value).format("DD-MM-YYYY"),
//     },
//     {
//       title: "Half",
//       dataIndex: "half",
//       width: 80,
//       render: (value: string) => (
//         <Tag color={value === "1H" ? "blue" : value === "2H" ? "purple" : "green"}>
//           {value || "Full"}
//         </Tag>
//       ),
//     },
//     {
//       title: "Status",
//       dataIndex: "status",
//       width: 150,
//       render: (value: string) => <Tag>{value || "-"}</Tag>,
//     },
//     {
//       title: "Current Allocation",
//       dataIndex: "allocated_type",
//       width: 190,
//       render: (value: string | null, row: LeaveRow) => (
//         <Text strong>
//           {row.allocation_source_type
//             ? `${row.allocation_source_type.toUpperCase()} | ${
//                 getSourceMonthName(
//                   Number(row.allocation_source_month) - 1
//                 )
//               } ${row.allocation_source_year || ""}`
//             : value || "UNALLOCATED"}
//         </Text>
//       ),
//     },
//     {
//       title: "Frozen",
//       dataIndex: "frozen",
//       width: 90,
//       render: (value: boolean) =>
//         value ? <Tag color="red">FROZEN</Tag> : <Tag color="green">OPEN</Tag>,
//     },
//     {
//       title: "New Allocation",
//       width: 175,
//       render: (_: any, row: LeaveRow) => (
//         <Select
//           value={drafts[row.id]?.type}
//           style={{ width: "100%" }}
//           options={allocationOptions}
//           onChange={(value) => updateDraft(row.id, "type", value)}
//         />
//       ),
//     },
//     {
//       title: "Source Month",
//       width: 135,
//       render: (_: any, row: LeaveRow) => (
//         <Select
//           value={drafts[row.id]?.month}
//           style={{ width: "100%" }}
//           disabled={drafts[row.id]?.type === "none"}
//           options={FINANCIAL_MONTHS.map((m) => ({
//             label: m.name,
//             value: m.index,
//           }))}
//           onChange={(value) => updateDraft(row.id, "month", value)}
//         />
//       ),
//     },
//     {
//       title: "Source Year",
//       width: 120,
//       render: (_: any, row: LeaveRow) => (
//         <Select
//           value={drafts[row.id]?.year}
//           style={{ width: "100%" }}
//           disabled={drafts[row.id]?.type === "none"}
//           options={Array.from({ length: 8 }, (_, i) => getCurrentFY() + 1 - i)
//             .map((year) => ({
//               label: String(year),
//               value: year,
//             }))}
//           onChange={(value) => updateDraft(row.id, "year", value)}
//         />
//       ),
//     },
//     {
//       title: "Action",
//       width: 140,
//       fixed: "right",
//       render: (_: any, row: LeaveRow) => (
//         <Button
//           type="primary"
//           icon={<SaveOutlined />}
//           size="small"
//           loading={savingId === row.id}
//           disabled={savingId !== null}
//           onClick={() => saveAllocation(row)}
//         >
//           Save
//         </Button>
//       ),
//     },
//   ];

//   const selectedEmployeeData = employees.find(
//     (emp) => emp.id === selectedEmployee
//   );

//   // ------------------------------------------------
//   // UI
//   // ------------------------------------------------

//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         padding: 20,
//         background: "#f5f7fa",
//       }}
//     >
//       <Card style={{ marginBottom: 16 }}>
//         <Title level={3} style={{ marginTop: 0 }}>
//           Manual Leave Allocation
//         </Title>

//         <Alert
//           type="success"
//           showIcon
//           icon={<SafetyOutlined />}
//           style={{ marginBottom: 16 }}
//           title="Leave record protection is enabled"
//           description={
//             "This page does not delete, insert, or recreate any leave records. Saving only changes the allocation-related fields of the selected existing record. Leave date, employee, status, half, and frozen status are preserved."
//           }
//         />

//         <Row gutter={[16, 16]}>
//           <Col xs={24} md={10}>
//             <Text strong>Select Employee</Text>
//             <Select
//               showSearch
//               allowClear
//               placeholder="Search employee name / code"
//               style={{ width: "100%", marginTop: 6 }}
//               loading={loadingEmployees}
//               value={selectedEmployee}
//               onChange={handleEmployeeChange}
//               optionFilterProp="label"
//               options={employees.map((emp) => ({
//                 label: `${emp.full_name} (${emp.employee_code || ""})`,
//                 value: emp.id,
//               }))}
//             />
//           </Col>

//           <Col xs={12} md={5}>
//             <Text strong>Financial Year</Text>
//             <Select
//               style={{ width: "100%", marginTop: 6 }}
//               value={selectedFY}
//               onChange={setSelectedFY}
//               options={Array.from({ length: 8 }, (_, i) => getCurrentFY() - i).map(
//                 (year) => ({
//                   label: `FY ${getFYLabel(year)}`,
//                   value: year,
//                 })
//               )}
//             />
//           </Col>

//           <Col xs={12} md={5}>
//             <Text strong>Status Filter</Text>
//             <Select
//               style={{ width: "100%", marginTop: 6 }}
//               value={statusFilter}
//               onChange={setStatusFilter}
//               options={[
//                 { label: "All statuses", value: "ALL" },
//                 { label: "Approved", value: "approved" },
//                 { label: "Unauthorized Leave", value: "Unauthorized_Leave" },
//                 { label: "Taken", value: "taken" },
//                 { label: "Pending", value: "pending" },
//                 { label: "Rejected", value: "rejected" },
//               ]}
//             />
//           </Col>

//           <Col xs={24} md={4}>
//             <Text strong>Search</Text>
//             <Input
//               placeholder="Search date / allocation"
//               style={{ marginTop: 6 }}
//               value={searchText}
//               onChange={(e) => setSearchText(e.target.value)}
//             />
//           </Col>
//         </Row>

//         {selectedEmployeeData && (
//           <div
//             style={{
//               marginTop: 16,
//               padding: 12,
//               background: "#f0f5ff",
//               borderRadius: 6,
//             }}
//           >
//             <Space wrap>
//               <Text strong>{selectedEmployeeData.full_name}</Text>
//               <Tag color="blue">{selectedEmployeeData.employee_code}</Tag>
//               <Text>{selectedEmployeeData.department}</Text>
//             </Space>
//           </div>
//         )}
//       </Card>

//       <Card
//         title={`Leave Records (${filteredLeaves.length})`}
//         extra={
//           selectedEmployee ? (
//             <Button
//               icon={<ReloadOutlined />}
//               onClick={() => loadLeaves(selectedEmployee)}
//               disabled={loadingLeaves}
//             >
//               Refresh
//             </Button>
//           ) : null
//         }
//       >
//         {!selectedEmployee ? (
//           <Alert
//             type="info"
//             showIcon
//             title="Select an employee to view and manually edit their leave allocations."
//           />
//         ) : (
//           <Spin spinning={loadingLeaves}>
//             <Table
//               rowKey="id"
//               columns={columns}
//               dataSource={filteredLeaves}
//               bordered
//               size="small"
//               scroll={{ x: 1250 }}
//               pagination={{
//                 pageSize: 25,
//                 showSizeChanger: true,
//                 pageSizeOptions: [25, 50, 100],
//                 showTotal: (total) => `Total ${total} records`,
//               }}
//             />
//           </Spin>
//         )}
//       </Card>
//     </div>
//   );
// }
























// "use client";

// import { useEffect, useMemo, useState } from "react";
// import {
//     Card,
//     Row,
//     Col,
//     Select,
//     Spin,
//     Button,
//     Modal,
//     Tag,
//     Space,
//     Typography,
//     message,
//     Tooltip,
//     Divider,
// } from "antd";
// import {
//     ReloadOutlined,
//     SaveOutlined,
//     EditOutlined,
//     SafetyOutlined,
// } from "@ant-design/icons";
// import { supabase } from "@/lib/supabase";
// import dayjs from "dayjs";

// const { Title, Text } = Typography;

// const FINANCIAL_MONTHS = [
//     { name: "APR", index: 3 },
//     { name: "MAY", index: 4 },
//     { name: "JUN", index: 5 },
//     { name: "JUL", index: 6 },
//     { name: "AUG", index: 7 },
//     { name: "SEP", index: 8 },
//     { name: "OCT", index: 9 },
//     { name: "NOV", index: 10 },
//     { name: "DEC", index: 11 },
//     { name: "JAN", index: 0 },
//     { name: "FEB", index: 1 },
//     { name: "MAR", index: 2 },
// ];

// const ALLOCATION_TYPES = [
//     { label: "Casual Leave", value: "casual", color: "#16a34a" },
//     { label: "Sick Leave", value: "sick", color: "#f59e0b" },
//     { label: "Earned Leave", value: "earned", color: "#2563eb" },
//     { label: "LOP", value: "lop", color: "#dc2626" },
//     { label: "Unallocated", value: "none", color: "#64748b" },
// ];

// type LeaveRow = {
//     id: string;
//     employee_id: string;
//     employee_name: string;
//     department: string;
//     leave_date: string;
//     half: string;
//     status?: string;
//     allocated_type?: string | null;
//     allocation_source_type?: string | null;
//     allocation_source_year?: number | null;
//     allocation_source_month?: number | null;
//     frozen?: boolean;
// };

// type Employee = {
//     id: string;
//     full_name: string;
//     employee_code?: string;
//     department?: string;
//     joining_date?: string;
// };

// type AllocationDraft = {
//     type: string;
//     year: number;
//     month: number;
// };

// const getCurrentFinancialYearStart = () => {
//     const today = dayjs();
//     return today.month() >= 3 ? today.year() : today.year() - 1;
// };

// const getFinancialYearLabel = (startYear: number) =>
//     `${startYear}-${String(startYear + 1).slice(-2)}`;

// const getFinancialYearStart = (year: number, monthIndex: number) =>
//     monthIndex >= 3 ? year : year - 1;

// const getSourceFinancialYear = (year: number, month1Based: number) =>
//     getFinancialYearStart(year, month1Based - 1);

// const getMonthYearFromDate = (date: string) => {
//     const d = dayjs(date);
//     return { year: d.year(), month: d.month() + 1 };
// };

// const normalizeType = (value: any): string => {
//     const text = String(value || "").trim().toLowerCase();

//     if (text === "casual" || text.startsWith("casual")) return "casual";
//     if (text === "sick" || text.startsWith("sick")) return "sick";
//     if (text === "earned" || text.startsWith("earned")) return "earned";
//     if (text === "lop" || text.startsWith("lop")) return "lop";

//     return "none";
// };

// const getAllocationType = (row: LeaveRow): string => {
//     return normalizeType(row.allocation_source_type || row.allocated_type);
// };

// const getAllocationMonthYear = (row: LeaveRow) => {
//     const fallback = getMonthYearFromDate(row.leave_date);

//     return {
//         year: Number(row.allocation_source_year) || fallback.year,
//         month: Number(row.allocation_source_month) || fallback.month,
//     };
// };

// const getAllocationCode = (
//     type: string,
//     year: number,
//     month: number
// ): string | null => {
//     if (type === "none") return null;

//     const monthString = String(month).padStart(2, "0");

//     switch (type) {
//         case "casual":
//             return `casual_allocated_${year}_${monthString}`;
//         case "sick":
//             return `sick_allocated_${year}_${monthString}`;
//         case "earned":
//             return `earned_${year}_${monthString}`;
//         case "lop":
//             return `lop_${year}_${monthString}`;
//         default:
//             return null;
//     }
// };

// const getTypeInfo = (type: string) =>
//     ALLOCATION_TYPES.find((item) => item.value === type) ||
//     ALLOCATION_TYPES[4];

// export default function ManualAllocationPage() {
//     const [employees, setEmployees] = useState<Employee[]>([]);
//     const [employeeId, setEmployeeId] = useState<string | undefined>();
//     const [employee, setEmployee] = useState<Employee | null>(null);
//     const [leaves, setLeaves] = useState<LeaveRow[]>([]);
//     const [loading, setLoading] = useState(false);
//     const [initialLoading, setInitialLoading] = useState(true);

//     const [selectedFinancialYear, setSelectedFinancialYear] = useState(
//         getCurrentFinancialYearStart()
//     );

//     const [editOpen, setEditOpen] = useState(false);
//     const [editingLeave, setEditingLeave] = useState<LeaveRow | null>(null);
//     const [draft, setDraft] = useState<AllocationDraft>({
//         type: "none",
//         year: getCurrentFinancialYearStart(),
//         month: 4,
//     });
//     const [saving, setSaving] = useState(false);

//     // --------------------------------------------------
//     // LOAD EMPLOYEES
//     // --------------------------------------------------

//     useEffect(() => {
//         loadEmployees();
//     }, []);

//     const loadEmployees = async () => {
//         setInitialLoading(true);

//         try {
//             const { data, error } = await supabase
//                 .schema("leave_management")
//                 .from("employees")
//                 .select("id, full_name, employee_code, department, joining_date")
//                 .order("full_name", { ascending: true });

//             if (error) throw error;

//             const validEmployees = data || [];
//             setEmployees(validEmployees);

//             if (validEmployees.length > 0) {
//                 const firstEmployee = validEmployees[0];
//                 setEmployeeId(firstEmployee.id);
//                 await loadEmployeeLeaves(firstEmployee.id, firstEmployee);
//             }
//         } catch (error: any) {
//             message.error(error.message || "Failed to load employees");
//         } finally {
//             setInitialLoading(false);
//         }
//     };

//     // --------------------------------------------------
//     // LOAD SELECTED EMPLOYEE LEAVES
//     // --------------------------------------------------

//     const loadEmployeeLeaves = async (
//         id: string,
//         employeeData?: Employee
//     ) => {
//         setLoading(true);

//         try {
//             const emp =
//                 employeeData || employees.find((item) => item.id === id) || null;

//             setEmployee(emp);

//             const { data, error } = await supabase
//                 .schema("leave_management")
//                 .from("leaves")
//                 .select(`
//           id,
//           employee_id,
//           employee_name,
//           department,
//           leave_date,
//           half,
//           status,
//           allocated_type,
//           allocation_source_type,
//           allocation_source_year,
//           allocation_source_month,
//           frozen
//         `)
//                 .eq("employee_id", id)
//                 .order("leave_date", { ascending: true })
//                 .order("half", { ascending: true });

//             if (error) throw error;

//             setLeaves(data || []);
//         } catch (error: any) {
//             message.error(error.message || "Failed to load leave records");
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleEmployeeChange = async (id: string) => {
//         setEmployeeId(id);
//         const selected = employees.find((item) => item.id === id) || null;
//         setEmployee(selected);
//         await loadEmployeeLeaves(id, selected || undefined);
//     };

//     const refreshData = async () => {
//         if (!employeeId) return;
//         await loadEmployeeLeaves(employeeId, employee || undefined);
//         message.success("Data refreshed");
//     };

//     // --------------------------------------------------
//     // FINANCIAL YEAR FILTER
//     // --------------------------------------------------

//     const filteredLeaves = useMemo(() => {
//         return leaves.filter((row) => {
//             const type = getAllocationType(row);

//             if (type !== "none") {
//                 const source = getAllocationMonthYear(row);
//                 return (
//                     getSourceFinancialYear(source.year, source.month) ===
//                     selectedFinancialYear
//                 );
//             }

//             const leaveDate = dayjs(row.leave_date);
//             return (
//                 getFinancialYearStart(leaveDate.year(), leaveDate.month()) ===
//                 selectedFinancialYear
//             );
//         });
//     }, [leaves, selectedFinancialYear]);

//     // --------------------------------------------------
//     // SUMMARY
//     // --------------------------------------------------

//     const summary = useMemo(() => {
//         const result = {
//             casual: 0,
//             sick: 0,
//             earned: 0,
//             lop: 0,
//             none: 0,
//             total: 0,
//         };

//         filteredLeaves.forEach((row) => {
//             const type = getAllocationType(row);
//             result[type as keyof typeof result] += 0.5;
//             result.total += 0.5;
//         });

//         return result;
//     }, [filteredLeaves]);

//     // --------------------------------------------------
//     // MONTHLY MATRIX
//     // --------------------------------------------------

//     const monthLeaves = (monthIndex: number, type: string) => {
//         return filteredLeaves.filter((row) => {
//             const rowType = getAllocationType(row);

//             if (rowType !== type) return false;

//             const allocationMonth = getAllocationMonthYear(row);

//             // Allocated leaves use the allocation source month
//             if (rowType !== "none") {
//                 return allocationMonth.month - 1 === monthIndex;
//             }

//             // Unallocated leave is displayed under the actual leave month
//             const leaveDate = dayjs(row.leave_date);
//             return leaveDate.month() === monthIndex;
//         });
//     };

//     const openEditor = (row: LeaveRow) => {
//         const source = getAllocationMonthYear(row);

//         setEditingLeave(row);
//         setDraft({
//             type: getAllocationType(row),
//             year: source.year,
//             month: source.month,
//         });
//         setEditOpen(true);
//     };

//     // --------------------------------------------------
//     // SAVE SINGLE RECORD
//     // --------------------------------------------------

//     const saveAllocation = async () => {
//         if (!editingLeave) return;

//         setSaving(true);

//         try {
//             const allocatedType = getAllocationCode(
//                 draft.type,
//                 draft.year,
//                 draft.month
//             );

//             const updatePayload = {
//                 allocated_type: allocatedType,
//                 allocation_source_type: draft.type === "none" ? null : draft.type,
//                 allocation_source_year: draft.type === "none" ? null : draft.year,
//                 allocation_source_month: draft.type === "none" ? null : draft.month,
//             };

//             // SAFETY: UPDATE ONLY THIS EXISTING LEAVE ROW.
//             // No insert, delete, leave-date changes or employee changes.
//             const { data, error } = await supabase
//                 .schema("leave_management")
//                 .from("leaves")
//                 .update(updatePayload)
//                 .eq("id", editingLeave.id)
//                 .eq("employee_id", editingLeave.employee_id)
//                 .select("id");

//             if (error) throw error;

//             if (!data || data.length !== 1) {
//                 throw new Error(
//                     "Save could not be verified. No success confirmation was issued."
//                 );
//             }

//             message.success("Allocation updated successfully");

//             setEditOpen(false);
//             setEditingLeave(null);

//             await loadEmployeeLeaves(employeeId!, employee || undefined);
//         } catch (error: any) {
//             console.error("Manual allocation save error:", error);
//             message.error(error.message || "Allocation update failed");
//         } finally {
//             setSaving(false);
//         }
//     };

//     // --------------------------------------------------
//     // MONTH CARD
//     // --------------------------------------------------

//     const renderMonthCell = (month: { name: string; index: number }, type: string) => {
//         const rows = monthLeaves(month.index, type);
//         const info = getTypeInfo(type);

//         return (
//             <div
//                 key={`${type}-${month.index}`}
//                 style={{
//                     border: "1px solid #d9d9d9",
//                     minHeight: 125,
//                     background: "#fff",
//                     display: "flex",
//                     flexDirection: "column",
//                     borderRadius: 5,
//                     overflow: "hidden",
//                 }}
//             >
//                 <div
//                     style={{
//                         padding: "7px 5px",
//                         textAlign: "center",
//                         background: "#f3f4f6",
//                         borderBottom: "1px solid #d9d9d9",
//                         fontWeight: 800,
//                         fontSize: 12,
//                         color: "#333",
//                     }}
//                 >
//                     {month.name}
//                     <span style={{ marginLeft: 5, color: "#777", fontWeight: 500 }}>
//                         ({rows.length * 0.5})
//                     </span>
//                 </div>

//                 <div
//                     style={{
//                         display: "flex",
//                         flexWrap: "wrap",
//                         gap: 4,
//                         padding: 5,
//                         alignContent: "flex-start",
//                         flex: 1,
//                     }}
//                 >
//                     {rows.length === 0 ? (
//                         <div
//                             style={{
//                                 color: "#d1d5db",
//                                 fontSize: 11,
//                                 width: "100%",
//                                 textAlign: "center",
//                                 paddingTop: 15,
//                             }}
//                         >
//                             —
//                         </div>
//                     ) : (
//                         rows.map((row) => (
//                             <Tooltip
//                                 key={row.id}
//                                 title={`${row.employee_name || ""} | ${row.status || ""} | ${row.frozen ? "Frozen" : "Not frozen"} | Click to edit`}
//                             >
//                                 <Tag
//                                     onClick={() => openEditor(row)}
//                                     style={{
//                                         cursor: "pointer",
//                                         margin: 0,
//                                         padding: "3px 5px",
//                                         fontSize: 11,
//                                         borderRadius: 4,
//                                         color: info.color,
//                                         background: `${info.color}12`,
//                                         borderColor: `${info.color}50`,
//                                         fontWeight: 700,
//                                     }}
//                                 >
//                                     {dayjs(row.leave_date).format("DD")}
//                                     {row.half ? ` ${row.half}` : ""}
//                                     {row.frozen ? " 🔒" : ""}
//                                     <EditOutlined style={{ marginLeft: 3, fontSize: 9 }} />
//                                 </Tag>
//                             </Tooltip>
//                         ))
//                     )}
//                 </div>
//             </div>
//         );
//     };

//     const renderLedger = (
//         title: string,
//         type: string,
//         color: string,
//         description: string
//     ) => (
//         <Card
//             style={{
//                 marginBottom: 18,
//                 borderRadius: 10,
//                 borderTop: `4px solid ${color}`,
//             }}
//             styles={{
//                 body: {
//                     padding: 12,
//                 },
//             }}
//         >
//             <div style={{ marginBottom: 12 }}>
//                 <Title level={5} style={{ margin: 0, color }}>
//                     {title}
//                 </Title>
//                 <Text type="secondary" style={{ fontSize: 12 }}>
//                     {description}
//                 </Text>
//             </div>

//             <div style={{ overflowX: "auto" }}>
//                 <div
//                     style={{
//                         display: "grid",
//                         gridTemplateColumns: "repeat(12, minmax(90px, 1fr))",
//                         gap: 5,
//                         minWidth: 1120,
//                     }}
//                 >
//                     {FINANCIAL_MONTHS.map((month) => renderMonthCell(month, type))}
//                 </div>
//             </div>
//         </Card>
//     );

//     if (initialLoading) {
//         return (
//             <div
//                 style={{
//                     minHeight: "80vh",
//                     display: "flex",
//                     justifyContent: "center",
//                     alignItems: "center",
//                 }}
//             >
//                 <Spin size="large" />
//             </div>
//         );
//     }

//     // --------------------------------------------------
//     // MAIN UI
//     // --------------------------------------------------

//     return (
//         <div
//             style={{
//                 padding: 20,
//                 minHeight: "100vh",
//                 background: "#f5f6f8",
//             }}
//         >
//             {/* HEADER */}
//             <Card
//                 style={{
//                     marginBottom: 18,
//                     borderRadius: 10,
//                     border: "1px solid #e5e7eb",
//                 }}
//             >
//                 <Row gutter={[12, 12]} align="middle">
//                     <Col xs={24} lg={8}>
//                         <Title level={4} style={{ margin: 0 }}>
//                             <SafetyOutlined style={{ marginRight: 8, color: "#1677ff" }} />
//                             Manual Leave Allocation
//                         </Title>
//                         <Text type="secondary">
//                             Graphical leave allocation ledger
//                         </Text>
//                     </Col>

//                     <Col xs={24} sm={12} lg={7}>
//                         <Select
//                             showSearch
//                             placeholder="Select employee"
//                             value={employeeId}
//                             onChange={handleEmployeeChange}
//                             optionFilterProp="label"
//                             style={{ width: "100%" }}
//                             options={employees.map((emp) => ({
//                                 value: emp.id,
//                                 label: `${emp.full_name} (${emp.employee_code || ""})`,
//                             }))}
//                         />
//                     </Col>

//                     <Col xs={12} sm={6} lg={4}>
//                         <Select
//                             value={selectedFinancialYear}
//                             onChange={setSelectedFinancialYear}
//                             style={{ width: "100%" }}
//                             options={Array.from({ length: 6 }, (_, i) => {
//                                 const year = getCurrentFinancialYearStart() - i;
//                                 return {
//                                     value: year,
//                                     label: `FY ${getFinancialYearLabel(year)}`,
//                                 };
//                             })}
//                         />
//                     </Col>

//                     <Col xs={12} sm={6} lg={5}>
//                         <Button
//                             icon={<ReloadOutlined />}
//                             onClick={refreshData}
//                             block
//                         >
//                             Refresh
//                         </Button>
//                     </Col>
//                 </Row>

//                 {employee && (
//                     <>
//                         <Divider style={{ margin: "15px 0" }} />
//                         <Row gutter={[12, 8]}>
//                             <Col xs={24} sm={12} lg={6}>
//                                 <Text strong>Name:</Text> {employee.full_name}
//                             </Col>
//                             <Col xs={24} sm={12} lg={6}>
//                                 <Text strong>Department:</Text> {employee.department || "-"}
//                             </Col>
//                             <Col xs={24} sm={12} lg={6}>
//                                 <Text strong>Employee Code:</Text> {employee.employee_code || "-"}
//                             </Col>
//                             <Col xs={24} sm={12} lg={6}>
//                                 <Text strong>Joining Date:</Text>{" "}
//                                 {employee.joining_date
//                                     ? dayjs(employee.joining_date).format("DD-MM-YYYY")
//                                     : "-"}
//                             </Col>
//                         </Row>
//                     </>
//                 )}
//             </Card>

//             {/* SUMMARY CARDS */}
//             <Row gutter={[12, 12]} style={{ marginBottom: 18 }}>
//                 {[
//                     { title: "CASUAL", value: summary.casual, color: "#16a34a" },
//                     { title: "SICK", value: summary.sick, color: "#f59e0b" },
//                     { title: "EARNED", value: summary.earned, color: "#2563eb" },
//                     { title: "LOP", value: summary.lop, color: "#dc2626" },
//                     { title: "UNALLOCATED", value: summary.none, color: "#64748b" },
//                 ].map((item) => (
//                     <Col xs={12} sm={8} md={4} lg={4} key={item.title}>
//                         <Card
//                             size="small"
//                             style={{
//                                 borderRadius: 9,
//                                 borderLeft: `4px solid ${item.color}`,
//                             }}
//                         >
//                             <div
//                                 style={{
//                                     fontSize: 11,
//                                     fontWeight: 800,
//                                     color: "#888",
//                                     letterSpacing: 0.5,
//                                 }}
//                             >
//                                 {item.title}
//                             </div>
//                             <div
//                                 style={{
//                                     fontSize: 24,
//                                     fontWeight: 800,
//                                     color: item.color,
//                                     marginTop: 3,
//                                 }}
//                             >
//                                 {item.value}
//                             </div>
//                         </Card>
//                     </Col>
//                 ))}
//             </Row>

//             {/* GRAPHICAL MONTHLY LEDGERS */}
//             {loading ? (
//                 <div style={{ padding: 50, textAlign: "center" }}>
//                     <Spin size="large" />
//                 </div>
//             ) : (
//                 <>
//                     {renderLedger(
//                         "Casual Leave Allocation",
//                         "casual",
//                         "#16a34a",
//                         "Click any leave entry to manually change its allocation."
//                     )}

//                     {renderLedger(
//                         "Sick Leave Allocation",
//                         "sick",
//                         "#f59e0b",
//                         "Click any leave entry to manually change its allocation."
//                     )}

//                     {renderLedger(
//                         "Earned Leave Allocation",
//                         "earned",
//                         "#2563eb",
//                         "Click any leave entry to manually change its allocation."
//                     )}

//                     {renderLedger(
//                         "Loss of Pay (LOP)",
//                         "lop",
//                         "#dc2626",
//                         "Click any leave entry to manually change its allocation."
//                     )}

//                     {renderLedger(
//                         "Unallocated Leave",
//                         "none",
//                         "#64748b",
//                         "Unallocated records are shown according to their actual leave month."
//                     )}
//                 </>
//             )}

//             {/* EDIT MODAL */}
//             <Modal
//                 title={
//                     <Space>
//                         <EditOutlined />
//                         Edit Leave Allocation
//                     </Space>
//                 }
//                 open={editOpen}
//                 onCancel={() => {
//                     if (!saving) {
//                         setEditOpen(false);
//                         setEditingLeave(null);
//                     }
//                 }}
//                 onOk={saveAllocation}
//                 okText="Save Allocation"
//                 okButtonProps={{
//                     loading: saving,
//                     icon: <SaveOutlined />,
//                 }}
//                 cancelButtonProps={{ disabled: saving }}
//                 destroyOnClose
//             >
//                 {editingLeave && (
//                     <>
//                         <Card
//                             size="small"
//                             style={{
//                                 marginBottom: 15,
//                                 background: "#f8fafc",
//                                 borderRadius: 8,
//                             }}
//                         >
//                             <div>
//                                 <Text strong>Employee: </Text>
//                                 {editingLeave.employee_name}
//                             </div>
//                             <div>
//                                 <Text strong>Leave Date: </Text>
//                                 {dayjs(editingLeave.leave_date).format("DD-MM-YYYY")}
//                             </div>
//                             <div>
//                                 <Text strong>Half: </Text>
//                                 {editingLeave.half || "Full"}
//                             </div>
//                             <div>
//                                 <Text strong>Status: </Text>
//                                 {editingLeave.status || "-"}
//                             </div>
//                             <div>
//                                 <Text strong>Frozen: </Text>
//                                 {editingLeave.frozen ? (
//                                     <Tag color="red">YES 🔒</Tag>
//                                 ) : (
//                                     <Tag color="green">NO</Tag>
//                                 )}
//                             </div>
//                         </Card>

//                         <div style={{ marginBottom: 7, fontWeight: 600 }}>
//                             Allocation Type
//                         </div>

//                         <Select
//                             value={draft.type}
//                             onChange={(value) => setDraft((prev) => ({ ...prev, type: value }))}
//                             style={{ width: "100%", marginBottom: 18 }}
//                             options={ALLOCATION_TYPES.map((item) => ({
//                                 value: item.value,
//                                 label: item.label,
//                             }))}
//                         />

//                         {draft.type !== "none" && (
//                             <>
//                                 <div style={{ marginBottom: 7, fontWeight: 600 }}>
//                                     Allocation Month
//                                 </div>

//                                 <Select
//                                     value={draft.month}
//                                     onChange={(month) => setDraft((prev) => ({ ...prev, month }))}
//                                     style={{ width: "100%", marginBottom: 18 }}
//                                     options={FINANCIAL_MONTHS.map((m) => ({
//                                         value: m.index + 1,
//                                         label: m.name,
//                                     }))}
//                                 />

//                                 <div style={{ marginBottom: 7, fontWeight: 600 }}>
//                                     Allocation Year
//                                 </div>

//                                 <Select
//                                     value={draft.year}
//                                     onChange={(year) => setDraft((prev) => ({ ...prev, year }))}
//                                     style={{ width: "100%", marginBottom: 18 }}
//                                     options={Array.from(
//                                         { length: 8 },
//                                         (_, i) => getCurrentFinancialYearStart() + 1 - i
//                                     ).map((year) => ({
//                                         value: year,
//                                         label: String(year),
//                                     }))}
//                                 />
//                             </>
//                         )}

//                         <div
//                             style={{
//                                 marginTop: 5,
//                                 padding: 10,
//                                 border: "1px solid #dbeafe",
//                                 background: "#eff6ff",
//                                 borderRadius: 7,
//                                 fontSize: 12,
//                             }}
//                         >
//                             <SafetyOutlined style={{ marginRight: 5, color: "#1677ff" }} />
//                             <b>Safe update:</b> Only the allocation fields of this existing
//                             leave record will be updated. The leave date, employee, half,
//                             status and frozen state will remain unchanged.
//                         </div>
//                     </>
//                 )}
//             </Modal>
//         </div>
//     );
// }





















"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Modal,
  Row,
  Select,
  Spin,
  Tag,
  Typography,
  message,
} from "antd";
import {
  ReloadOutlined,
  SaveOutlined,
  SafetyOutlined,
} from "@ant-design/icons";
import { supabase } from "@/lib/supabase";
import dayjs from "dayjs";

const { Title, Text } = Typography;

const FINANCIAL_MONTHS = [
  { name: "APR", index: 3 },
  { name: "MAY", index: 4 },
  { name: "JUN", index: 5 },
  { name: "JUL", index: 6 },
  { name: "AUG", index: 7 },
  { name: "SEP", index: 8 },
  { name: "OCT", index: 9 },
  { name: "NOV", index: 10 },
  { name: "DEC", index: 11 },
  { name: "JAN", index: 0 },
  { name: "FEB", index: 1 },
  { name: "MAR", index: 2 },
];

type AllocationType = "casual" | "sick" | "earned" | "lop" | "none";

interface Employee {
  id: string;
  employee_code: string;
  full_name: string;
  department?: string;
  joining_date?: string;
}

interface LeaveRow {
  id: string;
  employee_id: string;
  employee_name?: string;
  department?: string;
  leave_date: string;
  half: string;
  status?: string;
  allocated_type?: string | null;
  allocation_source_type?: string | null;
  allocation_source_year?: number | null;
  allocation_source_month?: number | null;
  frozen?: boolean;
}

interface ELCredit {
  employee_id: string;
  credit_date: string;
  count: number;
}

interface AllocationDraft {
  type: AllocationType;
  year: number;
  month: number;
}

const getCurrentFY = () => {
  const today = dayjs();
  return today.month() >= 3 ? today.year() : today.year() - 1;
};

const getFYLabel = (year: number) =>
  `${year}-${String(year + 1).slice(-2)}`;

const getAllocationType = (leave: LeaveRow): AllocationType => {
  const source = String(leave.allocation_source_type || "").toLowerCase();
  const allocated = String(leave.allocated_type || "").toLowerCase();

  if (source === "casual" || allocated.startsWith("casual_")) return "casual";
  if (source === "sick" || allocated.startsWith("sick_")) return "sick";
  if (source === "earned" || allocated.startsWith("earned_")) return "earned";
  if (source === "lop" || allocated.startsWith("lop")) return "lop";

  return "none";
};

const getAllocationCode = (
  type: AllocationType,
  year: number,
  month: number
): string | null => {
  const monthString = String(month).padStart(2, "0");

  switch (type) {
    case "casual":
      return `casual_allocated_${year}_${monthString}`;
    case "sick":
      return `sick_allocated_${year}_${monthString}`;
    case "earned":
      return `earned_${year}_${monthString}`;
    case "lop":
      return `lop_${year}_${monthString}`;
    default:
      return null;
  }
};

const getAllocationYear = (leave: LeaveRow) => {
  if (leave.allocation_source_year) {
    return Number(leave.allocation_source_year);
  }

  const match = String(leave.allocated_type || "").match(/_(\d{4})_(\d{2})$/);

  if (match) return Number(match[1]);

  return dayjs(leave.leave_date).year();
};

const getAllocationMonth = (leave: LeaveRow) => {
  if (leave.allocation_source_month) {
    return Number(leave.allocation_source_month);
  }

  const match = String(leave.allocated_type || "").match(/_(\d{4})_(\d{2})$/);

  if (match) return Number(match[2]);

  return dayjs(leave.leave_date).month() + 1;
};

const getHalf = (leave: LeaveRow) => {
  const half = String(leave.half || "").toUpperCase().trim();

  if (half.includes("1H")) return "1H";
  if (half.includes("2H")) return "2H";

  return half;
};

const getLeaveStatusColor = (status?: string) => {
  switch (status) {
    case "approved":
      return "green";
    case "Unauthorized_Leave":
      return "orange";
    case "taken":
      return "blue";
    default:
      return "default";
  }
};

export default function ManualAllocationPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
    null
  );

  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [credits, setCredits] = useState<ELCredit[]>([]);

  const [selectedFY, setSelectedFY] = useState(getCurrentFY());

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editingLeave, setEditingLeave] = useState<LeaveRow | null>(null);
  const [draft, setDraft] = useState<AllocationDraft>({
    type: "none",
    year: getCurrentFY(),
    month: 4,
  });

  const [modalOpen, setModalOpen] = useState(false);

  const selectedEmployee = useMemo(
    () => employees.find((emp) => emp.id === selectedEmployeeId) || null,
    [employees, selectedEmployeeId]
  );

  // --------------------------------------------------
  // LOAD EMPLOYEES
  // --------------------------------------------------

  const loadEmployees = useCallback(async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .schema("leave_management")
        .from("employees")
        .select("id, employee_code, full_name, department, joining_date")
        .order("full_name");

      if (error) throw error;

      const list = (data || []) as Employee[];

      setEmployees(list);

      if (!selectedEmployeeId && list.length > 0) {
        setSelectedEmployeeId(list[0].id);
      }
    } catch (error: any) {
      console.error(error);
      message.error(error.message || "Unable to load employees.");
    } finally {
      setLoading(false);
    }
  }, [selectedEmployeeId]);

  // --------------------------------------------------
  // LOAD SELECTED EMPLOYEE DATA
  // --------------------------------------------------

  const loadEmployeeData = useCallback(async () => {
    if (!selectedEmployeeId) return;

    try {
      setLoading(true);

      const [leavesResult, creditsResult] = await Promise.all([
        supabase
          .schema("leave_management")
          .from("leaves")
          .select(
            "id, employee_id, employee_name, department, leave_date, half, status, allocated_type, allocation_source_type, allocation_source_year, allocation_source_month, frozen"
          )
          .eq("employee_id", selectedEmployeeId)
          .in("status", ["approved", "Unauthorized_Leave", "taken"])
          .order("leave_date", { ascending: true }),

        supabase
          .schema("leave_management")
          .from("el_credits")
          .select("employee_id, credit_date, count")
          .eq("employee_id", selectedEmployeeId),
      ]);

      if (leavesResult.error) throw leavesResult.error;
      if (creditsResult.error) throw creditsResult.error;

      setLeaves((leavesResult.data || []) as LeaveRow[]);
      setCredits((creditsResult.data || []) as ELCredit[]);
    } catch (error: any) {
      console.error(error);
      message.error(error.message || "Unable to load employee allocation data.");
    } finally {
      setLoading(false);
    }
  }, [selectedEmployeeId]);

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (selectedEmployeeId) {
      loadEmployeeData();
    }
  }, [selectedEmployeeId, loadEmployeeData]);

  // --------------------------------------------------
  // FINANCIAL YEAR FILTER
  // --------------------------------------------------

  const getLeaveFY = (leave: LeaveRow) => {
    const type = getAllocationType(leave);

    const year =
      type === "none"
        ? dayjs(leave.leave_date).year()
        : getAllocationYear(leave);

    const month =
      type === "none"
        ? dayjs(leave.leave_date).month() + 1
        : getAllocationMonth(leave);

    return month >= 4 ? year : year - 1;
  };

  const filteredLeaves = useMemo(
    () =>
      leaves.filter((leave) => getLeaveFY(leave) === selectedFY),
    [leaves, selectedFY]
  );

  // --------------------------------------------------
  // MONTHLY EL ENTITLEMENT
  // --------------------------------------------------

  const getMonthlyELCredit = (year: number, month: number) => {
    return credits
      .filter((credit) => {
        const date = dayjs(credit.credit_date);

        return (
          date.isValid() &&
          date.year() === year &&
          date.month() + 1 === month
        );
      })
      .reduce((total, credit) => total + Number(credit.count || 0), 0);
  };

  const getMonthlyELUsed = (
    year: number,
    month: number,
    excludeLeaveId?: string
  ) => {
    return leaves
      .filter((leave) => {
        if (String(leave.id) === String(excludeLeaveId || "")) return false;

        return (
          getAllocationType(leave) === "earned" &&
          getAllocationYear(leave) === year &&
          getAllocationMonth(leave) === month
        );
      })
      .reduce((total) => total + 0.5, 0);
  };

  // --------------------------------------------------
  // MONTHLY SUMMARY
  // --------------------------------------------------

  const getMonthLeaves = (month: number) => {
    return filteredLeaves.filter((leave) => {
      const type = getAllocationType(leave);

      const allocationMonth =
        type === "none"
          ? dayjs(leave.leave_date).month() + 1
          : getAllocationMonth(leave);

      return allocationMonth === month;
    });
  };

  const getMonthSummary = (month: number) => {
    const monthLeaves = getMonthLeaves(month);

    const count = (type: AllocationType) =>
      monthLeaves.filter((leave) => getAllocationType(leave) === type).length;

    const year =
      month >= 4 ? selectedFY : selectedFY + 1;

    const entitlement = getMonthlyELCredit(year, month);
    const used = getMonthlyELUsed(year, month);

    return {
      casual: count("casual"),
      sick: count("sick"),
      earned: count("earned"),
      lop: count("lop"),
      none: count("none"),
      entitlement,
      used,
      balance: Math.max(0, entitlement - used),
    };
  };

  // --------------------------------------------------
  // OPEN EDITOR
  // --------------------------------------------------

  const openEditor = (leave: LeaveRow) => {
    if (leave.frozen) {
      message.warning("This leave record is frozen and cannot be edited.");
      return;
    }

    const type = getAllocationType(leave);

    setEditingLeave(leave);

    setDraft({
      type,
      year:
        type === "none"
          ? dayjs(leave.leave_date).year()
          : getAllocationYear(leave),
      month:
        type === "none"
          ? dayjs(leave.leave_date).month() + 1
          : getAllocationMonth(leave),
    });

    setModalOpen(true);
  };

  // --------------------------------------------------
  // VALIDATION
  // --------------------------------------------------

  const validateAllocation = (
    leave: LeaveRow,
    type: AllocationType,
    year: number,
    month: number
  ): string | null => {
    if (type === "none" || type === "lop") {
      return null;
    }

    const half = getHalf(leave);

    // Casual and Sick must be assigned to a half-day slot.
    if (
      (type === "casual" || type === "sick") &&
      half !== "1H" &&
      half !== "2H"
    ) {
      return "Casual and Sick allocation requires a 1H or 2H leave record.";
    }

    const otherLeaves = leaves.filter(
      (row) =>
        String(row.id) !== String(leave.id) &&
        String(row.employee_id) === String(leave.employee_id)
    );

    // CASUAL / SICK: one allocation per half per month.
    if (type === "casual" || type === "sick") {
      const duplicate = otherLeaves.some((row) => {
        return (
          getAllocationType(row) === type &&
          getAllocationYear(row) === year &&
          getAllocationMonth(row) === month &&
          getHalf(row) === half
        );
      });

      if (duplicate) {
        return `${type.toUpperCase()} ${half} is already allocated for ${dayjs(
          `${year}-${String(month).padStart(2, "0")}-01`
        ).format("MMM YYYY")}.`;
      }
    }

    // EARNED: check actual credit for the selected month.
    if (type === "earned") {
      const entitlement = getMonthlyELCredit(year, month);

      const used = getMonthlyELUsed(year, month, leave.id);

      if (entitlement <= 0) {
        return `No Earned Leave credit exists for ${dayjs(
          `${year}-${String(month).padStart(2, "0")}-01`
        ).format("MMMM YYYY")}.`;
      }

      if (used + 0.5 > entitlement) {
        const remaining = Math.max(0, entitlement - used);

        return `Earned Leave entitlement is exhausted. Monthly credit: ${entitlement} day(s). Already allocated: ${used} day(s). Remaining: ${remaining} day(s).`;
      }
    }

    return null;
  };

  // --------------------------------------------------
  // SAVE ALLOCATION
  // --------------------------------------------------

  const handleSave = async () => {
    if (!editingLeave) return;

    try {
      setSaving(true);

      // Do not allow frozen records to be changed.
      if (editingLeave.frozen) {
        throw new Error("This leave record is frozen.");
      }

      // Validate allocation before updating.
      const validationError = validateAllocation(
        editingLeave,
        draft.type,
        draft.year,
        draft.month
      );

      if (validationError) {
        message.error(validationError);
        return;
      }

      const allocationCode = getAllocationCode(
        draft.type,
        draft.year,
        draft.month
      );

      // IMPORTANT:
      // Only the four allocation fields are updated.
      // No leave record is inserted or deleted.
      const updatePayload = {
        allocated_type: allocationCode,
        allocation_source_type:
          draft.type === "none" ? null : draft.type,
        allocation_source_year:
          draft.type === "none" ? null : draft.year,
        allocation_source_month:
          draft.type === "none" ? null : draft.month,
      };

      const { data, error } = await supabase
        .schema("leave_management")
        .from("leaves")
        .update(updatePayload)
        .eq("id", editingLeave.id)
        .eq("employee_id", editingLeave.employee_id)
        .eq("frozen", false)
        .select("id");

      if (error) throw error;

      if (!data || data.length !== 1) {
        throw new Error(
          "Save could not be verified. The record may be frozen or unavailable."
        );
      }

      message.success("Allocation updated successfully.");

      setModalOpen(false);
      setEditingLeave(null);

      await loadEmployeeData();
    } catch (error: any) {
      console.error(error);
      message.error(error.message || "Unable to save allocation.");
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // RENDER MONTH LEDGER
  // --------------------------------------------------

  const renderLedger = (
    title: string,
    type: AllocationType,
    color: string
  ) => {
    return (
      <Card
        title={title}
        style={{
          marginBottom: 18,
          borderRadius: 10,
          borderTop: `4px solid ${color}`,
        }}
        styles={{ body: { padding: 12 } }}
      >
<div className="manual-month-grid">
          {FINANCIAL_MONTHS.map((month) => {
            const calendarMonth = month.index + 1;
            const monthYear =
              calendarMonth >= 4 ? selectedFY : selectedFY + 1;

            const monthLeaves = getMonthLeaves(calendarMonth).filter(
              (leave) => getAllocationType(leave) === type
            );

            const entitlement = getMonthlyELCredit(
              monthYear,
              calendarMonth
            );

            const used = getMonthlyELUsed(
              monthYear,
              calendarMonth
            );

            return (
              <div
  key={month.name}
  className="manual-month-card"
>
                <div
                  style={{
                    textAlign: "center",
                    fontWeight: 700,
                    borderBottom: "1px solid #eee",
                    paddingBottom: 5,
                    marginBottom: 6,
                  }}
                >
                  {month.name}
                  <div style={{ fontSize: 10, color: "#888" }}>
                    {monthYear}
                  </div>
                </div>

                {type === "earned" && (
                  <div style={{ fontSize: 10, marginBottom: 5 }}>
                    <div style={{ color: "#389e0d" }}>
                      Credit: {entitlement}
                    </div>
                    <div style={{ color: "#1677ff" }}>
                      Used: {used}
                    </div>
                    <div style={{ color: "#722ed1" }}>
                      Balance: {Math.max(0, entitlement - used)}
                    </div>
                  </div>
                )}

                {monthLeaves.length === 0 ? (
                  <div
                    style={{
                      color: "#bbb",
                      textAlign: "center",
                      fontSize: 11,
                      paddingTop: 12,
                    }}
                  >
                    No records
                  </div>
                ) : (
                  monthLeaves.map((leave) => (
                    <Button
                      key={leave.id}
                      size="small"
                      block
                      type="text"
                      onClick={() => openEditor(leave)}
                      disabled={!!leave.frozen}
                      style={{
                        height: "auto",
                        whiteSpace: "normal",
                        padding: "4px 2px",
                        marginBottom: 3,
                        border: `1px solid ${color}`,
                        color,
                        borderRadius: 5,
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 600 }}>
                        {dayjs(leave.leave_date).format("DD/MM")}
                      </div>
                      <div style={{ fontSize: 10 }}>
                        {getHalf(leave)}
                        {leave.frozen ? " 🔒" : ""}
                      </div>
                    </Button>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </Card>
    );
  };

  // --------------------------------------------------
  // RENDER UNALLOCATED LEDGER
  // --------------------------------------------------

  const renderUnallocated = () => (
    <Card
      title="Unallocated Leave Records"
      style={{
        marginBottom: 18,
        borderRadius: 10,
        borderTop: "4px solid #8c8c8c",
      }}
      styles={{ body: { padding: 12 } }}
    >
      {filteredLeaves.filter(
        (leave) => getAllocationType(leave) === "none"
      ).length === 0 ? (
        <Empty description="All leave records have an allocation." />
      ) : (
        <Row gutter={[8, 8]}>
          {filteredLeaves
            .filter((leave) => getAllocationType(leave) === "none")
            .map((leave) => (
              <Col key={leave.id}>
                <Button
                  size="small"
                  onClick={() => openEditor(leave)}
                  disabled={!!leave.frozen}
                >
                  {dayjs(leave.leave_date).format("DD/MM/YYYY")}(
                  {getHalf(leave)})
                  {leave.frozen ? " 🔒" : ""}
                </Button>
              </Col>
            ))}
        </Row>
      )}
    </Card>
  );

  // --------------------------------------------------
  // SUMMARY
  // --------------------------------------------------

  const summary = useMemo(() => {
    const result = {
      casual: 0,
      sick: 0,
      earned: 0,
      lop: 0,
      none: 0,
    };

    filteredLeaves.forEach((leave) => {
      const type = getAllocationType(leave);
      result[type] += 0.5;
    });

    return result;
  }, [filteredLeaves]);

  // --------------------------------------------------
  // PAGE
  // --------------------------------------------------

  return (
    <div
      style={{
        padding: 20,
        minHeight: "100vh",
        background: "#f5f5f5",
      }}
    >
      <Card
        style={{ marginBottom: 18, borderRadius: 10 }}
        title={
          <Title level={4} style={{ margin: 0 }}>
            Manual Leave Allocation
          </Title>
        }
        extra={
          <Button
            icon={<ReloadOutlined />}
            onClick={loadEmployeeData}
            loading={loading}
          >
            Refresh
          </Button>
        }
      >
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={12}>
            <Text strong>Select Employee</Text>
            <Select
              showSearch
              optionFilterProp="label"
              style={{ width: "100%", marginTop: 5 }}
              placeholder="Select employee"
              value={selectedEmployeeId}
              onChange={setSelectedEmployeeId}
              options={employees.map((emp) => ({
                value: emp.id,
                label: `${emp.full_name} (${emp.employee_code})`,
              }))}
            />
          </Col>

          <Col xs={24} md={6}>
            <Text strong>Financial Year</Text>
            <Select
              style={{ width: "100%", marginTop: 5 }}
              value={selectedFY}
              onChange={setSelectedFY}
              options={Array.from({ length: 10 }, (_, i) => {
                const year = getCurrentFY() - i;
                return {
                  value: year,
                  label: `FY ${getFYLabel(year)}`,
                };
              })}
            />
          </Col>

          <Col xs={24} md={6}>
            <Text strong>Employee</Text>
            <div style={{ marginTop: 5 }}>
              {selectedEmployee ? (
                <>
                  <div>{selectedEmployee.full_name}</div>
                  <Text type="secondary">
                    {selectedEmployee.employee_code} ·{" "}
                    {selectedEmployee.department || ""}
                  </Text>
                </>
              ) : (
                "Select an employee"
              )}
            </div>
          </Col>
        </Row>
      </Card>

      <Alert
        showIcon
        icon={<SafetyOutlined />}
        type="info"
        style={{ marginBottom: 18 }}
        title="Data protection"
        description="Manual allocation updates only allocation fields on an existing leave record. It never inserts or deletes leave records. Frozen records cannot be edited."
      />

      {loading ? (
        <div style={{ textAlign: "center", padding: 60 }}>
          <Spin size="large" />
          <div style={{ marginTop: 12 }}>Loading allocation records...</div>
        </div>
      ) : selectedEmployeeId ? (
        <>
          <Row gutter={[12, 12]} style={{ marginBottom: 18 }}>
            {[
              {
                title: "Casual Leave",
                value: summary.casual,
                color: "#1677ff",
              },
              {
                title: "Sick Leave",
                value: summary.sick,
                color: "#d48806",
              },
              {
                title: "Earned Leave",
                value: summary.earned,
                color: "#389e0d",
              },
              {
                title: "LOP",
                value: summary.lop,
                color: "#cf1322",
              },
              {
                title: "Unallocated",
                value: summary.none,
                color: "#8c8c8c",
              },
            ].map((item) => (
              <Col xs={12} sm={8} md={4} key={item.title}>
                <Card size="small" style={{ borderRadius: 8 }}>
                  <Text type="secondary">{item.title}</Text>
                  <Title
                    level={3}
                    style={{ margin: 0, color: item.color }}
                  >
                    {item.value}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 10 }}>
                    Days
                  </Text>
                </Card>
              </Col>
            ))}
          </Row>

          {renderLedger("Casual Leave Allocation", "casual", "#1677ff")}

          {renderLedger("Sick Leave Allocation", "sick", "#d48806")}

          {renderLedger("Earned Leave Allocation", "earned", "#389e0d")}

          {renderLedger("Loss of Pay Allocation", "lop", "#cf1322")}

          {renderUnallocated()}
        </>
      ) : (
        <Empty description="No employees found." />
      )}

      <Modal
        title="Edit Leave Allocation"
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setEditingLeave(null);
        }}
        onOk={handleSave}
        okText="Save Allocation"
        okButtonProps={{
          loading: saving,
          icon: <SaveOutlined />,
        }}
        destroyOnHidden
      >
        {editingLeave && (
          <>
            <Card size="small" style={{ marginBottom: 15 }}>
              <Row gutter={[8, 8]}>
                <Col span={12}>
                  <Text type="secondary">Employee</Text>
                  <div>{editingLeave.employee_name || selectedEmployee?.full_name}</div>
                </Col>

                <Col span={12}>
                  <Text type="secondary">Leave Date</Text>
                  <div>
                    {dayjs(editingLeave.leave_date).format("DD MMM YYYY")}
                  </div>
                </Col>

                <Col span={12}>
                  <Text type="secondary">Half</Text>
                  <div>{getHalf(editingLeave)}</div>
                </Col>

                <Col span={12}>
                  <Text type="secondary">Status</Text>
                  <div>
                    <Tag color={getLeaveStatusColor(editingLeave.status)}>
                      {editingLeave.status || "Unknown"}
                    </Tag>
                  </div>
                </Col>
              </Row>
            </Card>

            <Text strong>Allocation Type</Text>
            <Select
              value={draft.type}
              onChange={(type: AllocationType) =>
                setDraft((previous) => ({ ...previous, type }))
              }
              style={{ width: "100%", marginTop: 5, marginBottom: 15 }}
              options={[
                { value: "casual", label: "Casual Leave" },
                { value: "sick", label: "Sick Leave" },
                { value: "earned", label: "Earned Leave" },
                { value: "lop", label: "Loss of Pay (LOP)" },
                { value: "none", label: "Unallocated" },
              ]}
            />

            {draft.type !== "none" && (
              <>
                <Text strong>Allocation Month</Text>
                <Select
                  value={draft.month}
                  onChange={(month) =>
                    setDraft((previous) => ({ ...previous, month }))
                  }
                  style={{ width: "100%", marginTop: 5, marginBottom: 15 }}
                  options={FINANCIAL_MONTHS.map((month) => ({
                    value: month.index + 1,
                    label: `${month.name} ${
                      month.index + 1 >= 4
                        ? draft.year
                        : draft.year + 1
                    }`,
                  }))}
                />

                <Text strong>Allocation Year</Text>
                <Select
                  value={draft.year}
                  onChange={(year) =>
                    setDraft((previous) => ({ ...previous, year }))
                  }
                  style={{ width: "100%", marginTop: 5, marginBottom: 15 }}
                  options={Array.from({ length: 12 }, (_, i) => {
                    const year = getCurrentFY() - 5 + i;
                    return {
                      value: year,
                      label: String(year),
                    };
                  })}
                />
              </>
            )}

            {draft.type === "earned" && (
              <Alert
                type="info"
                showIcon
                style={{ marginBottom: 12 }}
                title="Earned Leave entitlement"
                description={(() => {
                  const entitlement = getMonthlyELCredit(
                    draft.year,
                    draft.month
                  );

                  const used = getMonthlyELUsed(
                    draft.year,
                    draft.month,
                    editingLeave.id
                  );

                  return `Credit: ${entitlement} day(s). Already allocated to other records: ${used} day(s). This record will consume 0.5 day.`;
                })()}
              />
            )}

            {(draft.type === "casual" || draft.type === "sick") && (
              <Alert
                type="info"
                showIcon
                style={{ marginBottom: 12 }}
                title="Half-day slot restriction"
                description={`Only one ${getHalf(
                  editingLeave
                )} ${draft.type.toUpperCase()} allocation is allowed per employee in the selected month.`}
              />
            )}

            {draft.type === "lop" && (
              <Alert
                type="success"
                showIcon
                style={{ marginBottom: 12 }}
                title="LOP has no allocation limit."
              />
            )}

            <Divider />

            <Text type="secondary">
              Saving changes only this leave record's allocation fields.
              The leave date, employee, half-day, and status remain unchanged.
            </Text>
          </>
        )}
      </Modal>
    </div>
  );
}
