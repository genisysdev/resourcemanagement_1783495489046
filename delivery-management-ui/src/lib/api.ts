// import { mockRisk} from './mock-data';
// import { Risk, RiskFormData } from '@/models/risk';

// // Simulated API delay
// const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));


// export async function getRisk(): Promise<Risk[]> {
//   // Simulate API call
//   await delay(1000);
//   return mockRisk;
// }

// export async function saveRisk(risk: RiskFormData): Promise<Risk> {
//   // Simulate API call
//   await delay(1000);
//   const newRisk: Risk = {
//     id: Math.random().toString(36).substr(2, 9),
//     ...risk,
//   };
//   return newRisk;
// }

// export async function updateRisk(id: string, risk: RiskFormData): Promise<Risk> {
//   // Simulate API call
//   await delay(1000);
//   const updatedRisk: Risk = {
//     id,
//     ...risk,
//   };
//   return updatedRisk;
// }


