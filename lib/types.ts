export interface User { id?: string; _id?: string; name: string; email: string; role: string }
export interface Doctor { _id: string; name: string; specialization: string; hospital: string; phone: string; email: string; patientCount?: number; createdAt: string; updatedAt: string }
export interface Patient { _id: string; name: string; age: number; gender: string; phone: string; condition: string; diagnosis: string; doctor: Doctor | string; createdAt: string; updatedAt: string }
export interface Pagination { page: number; limit: number; total: number; totalPages: number }
export interface Paginated<T> { data: T[]; pagination: Pagination }
export interface DashboardData {
  totals: { totalDoctors: number; totalPatients: number; patientsToday: number; patientsLast7: number; patientsLast30: number };
  patientsPerDoctor: { doctorId: string; name: string; specialization: string; patients: number }[];
  bySpecialization: { name: string; value: number }[];
  byCondition: { name: string; value: number }[];
  last30Days: { date: string; patients: number }[];
  recentPatients: Patient[];
}
export const CONDITIONS = ['Stable', 'Improving', 'Critical', 'Recovered', 'Under Observation'];
export const GENDERS = ['Male', 'Female', 'Other'];
