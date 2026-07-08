import { ColumnDef } from "@tanstack/react-table";
import { AppUser } from "@/models/app-user";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Edit, Trash2 } from "lucide-react";
import { AddUsersDialog } from "@/components/access/AddUsersDialog";
import { useState } from "react";
import { toast } from "react-toastify";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ColumnProps {
  onDeleteUser: (userId: string) => void;
  onEditUser: (updatedUsers: AppUser[]) => void;
}

export const columnDefinitions = ({
  onDeleteUser,
  onEditUser,
}: ColumnProps): ColumnDef<AppUser>[] => [
    {
      accessorKey: "email",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Email
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "canManageAccess",
      header: "Manage Access",
    },
    {
      accessorKey: "addedBy",
      header: "Added By",
    },
    {
      accessorKey: "addedAt",
      header: "Added At",
      cell: ({ row }) => {
        return format(new Date(row.getValue("addedAt")), "MMM d, yyyy HH:mm");
      },
    },
    {
      header: "Actions",
      cell: ({ row }) => {
        const user = row.original;
        const [editDialogOpen, setEditDialogOpen] = useState(false);
        const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

        const handleEdit = async (updatedData: AppUser) => {
          try {
            onEditUser([{ ...user, ...updatedData }]);
            toast.success("User updated successfully!");
          } catch (error) {
            console.error("Failed to update user:", error);
          }
        };

        const handleDelete = () => {
          setConfirmDialogOpen(true);
        };

        const confirmDelete = async () => {
          try {
            onDeleteUser(user._id);
            toast.success("User deleted successfully!");
          } catch (error) {
            console.error("Failed to delete user:", error);
          }
          setConfirmDialogOpen(false);
        };

        const cancelDelete = () => {
          setConfirmDialogOpen(false);
        };

        return (
          <div className="flex space-x-2 relative">
            <Button variant="ghost" onClick={() => setEditDialogOpen(true)}>
              <Edit className="h-4 w-4" />
            </Button>
            <AddUsersDialog
              open={editDialogOpen}
              onOpenChange={setEditDialogOpen}
              user={user}
              onSave={handleEdit}
            />
            <Button variant="ghost" onClick={handleDelete}>
              <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
            </Button>
            <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
            <DialogContent className="bg-white dark:bg-black p-6 rounded-lg shadow-xl dark:text-white w-[400px]">
              <DialogHeader>
                <DialogTitle className="flex justify-between items-center">
                  <span>Are you sure?</span>
                  {/* Dialog component should automatically provide the close button (X) */}
                </DialogTitle>
              </DialogHeader>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
                Are you sure you want to delete <strong>{user.email}</strong>?
              </p>
              <div className="flex justify-end space-x-4">
                <Button variant="outline" size="sm" onClick={cancelDelete}>
                  No
                </Button>
                <Button variant="destructive" size="sm" onClick={confirmDelete}>
                  Yes
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      );
    },
  },
];
           
       