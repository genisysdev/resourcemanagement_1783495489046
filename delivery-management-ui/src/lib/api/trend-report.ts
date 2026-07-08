import axiosInstance from '@/lib/axiosInstance';
import {TrendReport} from '@/models/trend-report';

export async function getTrendReports(): Promise<[TrendReport]> {
    try {
      const res = await axiosInstance.get('reports');
      return res.data;
    } catch (error: any) {
      throw new Error('Error fetching Project');
    }
  }