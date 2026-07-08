import { Practice } from "../../models/employee/practice";

export const getPracticeName = (practice: Practice): string => {
    switch (practice) {
        case Practice.Cloud:
            return "Cloud";
        case Practice.DataManagement:
            return "Data Management";
        case Practice.DigitalFuturing:
            return "Digital Futuring";
        case Practice.EnterpriseSolutions:
            return "Enterprise Solutions";
        case Practice.Management:
            return "Management";
        default:
            return "Practice Not Set";
    }
};