import axiosInstance from '@/lib/axiosInstance';
import { Dashboard } from '@/models/dashboard';
import { EmpFilteredData } from '@/models/emp-filter';
import { AllocationFilteredData } from '@/models/allocation-filter';
import { EMP_FILTER_TYPE } from '@/lib/enum/dashboard';
import { PartiallyAvailableEmployee } from '@/models/partially-available';
export async function getDashboard(): Promise<Dashboard[]> {
  try {
    const res = await axiosInstance.get('reports');
    return res.data;
  } catch {
    throw new Error('Error fetching report');
  }
}

export async function getEmpData(filterType: number): Promise<EmpFilteredData[]> {
  try {
    const res = await axiosInstance.get(`reports/filteredreport?filterType=${filterType}`);
    return res.data;
  } catch (error) {
    if (error instanceof Error) {
      console.error('Error fetching Employee Data:', error);
      throw new Error(`Error fetching Employee Data: ${error.message}`);
    } else {
      console.error('Error fetching Employee Data:', error);
      throw new Error('Error fetching Employee Data.');
    }
  }
}

export async function getAllocationData(filterType: number): Promise<AllocationFilteredData[]> {
  try {
    let res;
    if (filterType === EMP_FILTER_TYPE.Unbilled) {
      res = await axiosInstance.get(`reports/unbilled`);
    }
    else {
      res = await axiosInstance.get(`reports/filteredreport?filterType=${filterType}`);
    }
    return filterType === EMP_FILTER_TYPE.Unbilled ? res.data.projectAssignments : res.data;
  } catch (error) {
    if (error instanceof Error) {
      console.error('Error fetching allocation Data:', error);
      throw new Error(`Error fetching allocation Data: ${error.message}`);
    } else {
      console.error('Error fetching allocation Data:', error);
      throw new Error('Error fetching allocation Data.');
    }
  }
}

export async function getPartiallyAvailableEmpData(): Promise<PartiallyAvailableEmployee[]> {
  try {
    const res = await axiosInstance.get<PartiallyAvailableEmployee[]>(
      "reports/availableresources"
    );
    return res.data;
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error fetching partially available employee data:", error);
      throw new Error(`Error fetching partially available employee data: ${error.message}`);
    }
    console.error("Error fetching partially available employee data:", error);
    throw new Error("Error fetching partially available employee data.");
  }
}