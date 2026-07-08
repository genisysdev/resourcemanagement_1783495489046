import { UserRole } from "../enum/userEnum";

export const getRoleName = (role: UserRole): string => {
  switch (role) {
    case UserRole.SD:
      return 'SD';
    case UserRole.PM:
      return 'PM';
    default:
      return 'Default';
  }
};
