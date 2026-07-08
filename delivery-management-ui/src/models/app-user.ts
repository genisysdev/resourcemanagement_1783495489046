import { UserRole } from "@/lib/enum/userEnum";

export interface AppUser {
  _id: string; // Optional in case some users have only `id`
  id?: string; // Add this - from API response
  email?: string;
  name?: string; // Add this - from API response
  genisysId?: string; // Optional if not always returned
  canManageAccess?: boolean;
  isActive?: boolean;
  addedBy?: string;
  addedAt?: Date;
  role?: UserRole;
}

export interface AppUserFormData {
  email: string;
  canManageAccess: boolean;
  role: UserRole;
}
