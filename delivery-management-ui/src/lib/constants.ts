export const DEPARTMENTS = ["HR", "Finance", "SD"] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const DATE_FORMAT = "dd-MM-yyyy";

export const ALLOCATION_DATE_FORMAT = "MMM d, yyyy";

export const REPORT_DATE_FORMAT = "MMM d, yyyy";

export const VALID_NAME_REGEX = /^[a-zA-Z\s]*$/;

export const VALID_CLIENT_PROJECT_NAME_REGEX = /^[a-zA-Z][a-zA-Z0-9\s\._-]*$/;

export const sortUsersByName = (users: any[]) => {
    return users.sort((a, b) => a.name?.localeCompare(b.name || ''));
  };
  
