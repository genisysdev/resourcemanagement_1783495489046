import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { addAppUsers, updateAppUser } from "@/lib/api/app-users";
import { AppUser, AppUserFormData } from "@/models/app-user";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { UserRole } from "@/lib/enum/userEnum";
import { getRoleName } from "@/lib/utils/roleUtils";
import { useAppStore } from "@/lib/store";

interface AddUsersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (users: AppUser[]) => void;
  user?: AppUser;
  onSave?: (updatedData: AppUser) => Promise<void>;
}

export function AddUsersDialog({
  open,
  onOpenChange,
  onSuccess,
  user,
  onSave,
}: Readonly<AddUsersDialogProps>) {
  const { userContext } = useAppStore();

  const [userDetails, setUserDetails] = useState({
    email: user?.email || "",
    canManageAccess: user?.canManageAccess || false,
    role: (user?.role as UserRole) || undefined,
  });
  const [processing, setProcessing] = useState(false);
  const [userExists, setUserExists] = useState<string | null>(null);

  const resetForm = () => {
    setUserDetails({
      email: user?.email || "",
      canManageAccess: user?.canManageAccess || false,
      role: (user?.role as UserRole) || undefined,
    });
    setUserExists(null);
  };

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setUserExists(null);

    if (!userDetails.email) {
      setUserExists("Email is required.");
      setProcessing(false);
      return;
    }

    try {
      const formData: AppUserFormData = {
        email: userDetails.email,
        canManageAccess: userDetails.canManageAccess,
        role: userDetails.role as UserRole,
      };

      if (user && onSave) {
        await updateAppUser(user._id, formData);
        onSave({ ...user, ...formData });
      } else if (onSuccess) {
        const newUser = await addAppUsers(formData);
        onSuccess([newUser]);
      }
      setUserDetails({
        email: "",
        canManageAccess: false,
        role: userDetails.role as UserRole,
      });
      onOpenChange(false);
    } catch (error: any) {
      setUserExists(error.response?.data?.message || "User already exists.");
    } finally {
      setProcessing(false);
    }
  };

  const loggedInUserRole = userContext?.role;
  const roles = [
    UserRole.PM,
    UserRole.Default,
    ...(loggedInUserRole === UserRole.SD ? [UserRole.SD] : []),
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>
            {user ? "Edit User" : "Give access to user"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-1">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <input
                id="email"
                type="email"
                value={userDetails.email}
                onChange={(e) =>
                  setUserDetails({ ...userDetails, email: e.target.value })
                }
                placeholder="usermail@genisys-group.com"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!!user}
              />
              {userExists && (
                <p className="text-sm text-red-500">{userExists}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="role">
                Role <span className="text-red-500">*</span>
              </Label>
              <Select
                value={userDetails.role}
                onValueChange={(value) =>
                  setUserDetails({ ...userDetails, role: value as UserRole })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((value) => (
                    <SelectItem key={value} value={value}>
                      {getRoleName(value as UserRole)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label>
                <Checkbox
                  checked={userDetails.canManageAccess}
                  onCheckedChange={(checked) =>
                    setUserDetails({
                      ...userDetails,
                      canManageAccess: checked as boolean,
                    })
                  }
                />
                {" Can Manage Access"}
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={processing}>
              {processing
                ? user
                  ? "Updating User..."
                  : "Adding User..."
                : user
                ? "Update User"
                : "Add User"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
