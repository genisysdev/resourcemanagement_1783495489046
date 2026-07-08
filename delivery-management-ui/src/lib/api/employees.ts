import { Employee,EmployeeFormData } from "@/models/employee/employee";
import axiosInstance from "../axiosInstance";
import {EMPLOYEE_DIRECTORY_FILTER} from "@/lib/enum/filterEnum";

export async function getEmployees(roleFilter:boolean,checkAD?: boolean): Promise<Employee[]> {
    try {
        const params: { checkAD?: boolean } = {};
        if (checkAD !== undefined) {
            params.checkAD = checkAD;
        }

        const response = await axiosInstance.get("employees/"+(roleFilter ? EMPLOYEE_DIRECTORY_FILTER.directReportees : 0 ), { params });
        return response.data;
    } catch (error) {
        console.error('Error fetching employees:', error);
        throw new Error('Error fetching employees');
    }
}

export async function getMasterEmpData(): Promise<[]> {
    try {
        const response = await axiosInstance.get("reports/masterdata");
        return response.data;
    } catch (error) {
        console.error('Error fetching master employee data:', error);
        throw error;
    }
}

export async function getEmployeesforAssignment(): Promise<Employee[]> {
    try {
        const response = await axiosInstance.get("employees/assignment");
        return response.data;
    } catch (error) {
        console.error('Error fetching employees for assignment:', error);
        throw error;
    }
}

export async function updateEmployee(employeeId: string, employee: EmployeeFormData): Promise<Employee> {
    try {
      const response = await axiosInstance.put("employees/"+employeeId, employee);
      return response.data;
    } catch (error) {
      throw new Error('Error updating employees');
    }
}

 // Delete Employee
export const deleteEmployee = async (id: string): Promise<Employee[]> => {
    if (!id) {
      throw new Error('Invalid employee ID');
    }
  
    try {
      const response = await axiosInstance.delete(`/employees/${id}`);
      return response.data; 
    } catch (error) {
      console.error('Error deleting Employee:', error);
      if (error instanceof Error) {
        throw new Error(`Error deleting Employee: ${error.message}`);
      }
      throw new Error(`Error deleting Employee: ${String(error)}`);
    }
};