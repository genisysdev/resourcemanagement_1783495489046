import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { AppUser } from '@/models/app-user';
import { getAppUsers, deleteAppUser } from '@/lib/api/app-users';
import { UsersTable } from './UsersTable';
import { AddUsersDialog } from './AddUsersDialog';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export function ManageAccess() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await getAppUsers();
      setUsers(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load users' + error,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteAppUser(userId);
      setUsers((prevUsers) => prevUsers.filter((user) => user._id !== userId));
      toast({
        title: 'Success',
        description: 'User deleted successfully',
        variant: 'default',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete user: ' + error,
        variant: 'destructive',
      });
    }
  };

  const handleEditUser = (updatedUsers: AppUser[]) => {
    setUsers((prevUsers) => {
      const updatedIds = new Set(updatedUsers.map((u) => u._id));
      return prevUsers.map((user) =>
        updatedIds.has(user._id) ? updatedUsers.find((u) => u._id === user._id) || user : user
      );
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Manage Access</h2>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      <UsersTable
        data={users}
        onDeleteUser={handleDeleteUser}
        onEditUser={handleEditUser}
      />

      <AddUsersDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={(newUsers) => {
          setUsers([...users, ...newUsers]);
        }}
      />
    </div>
  );
}