import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getCurrentUser, logout } from '@/lib/auth';
import { useAppStore } from "@/lib/store";

export function UserMenu() {
  const { setCurrentRoute, userContext } = useAppStore();
  const user = getCurrentUser();
  const userInitial = user?.name?.charAt(0) || user?.username?.charAt(0) || '?';
  const displayName = user?.name || user?.username || 'User';

  const handleLogout = async () => {
    await logout();
    window.location.reload();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="outline-none">
          <Avatar className="h-8 w-8 hover:opacity-80 border border-gray-300">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {userInitial}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-56 rounded-md shadow-md border-none bg-white text-black"
      >
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem className="flex items-center gap-2" disabled>
          <span className="text-sm font-medium">{displayName}</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {userContext?.canManageAccess && (
          <>
            <DropdownMenuItem onClick={() => setCurrentRoute('access')}>
              Manage Access
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuItem
          onClick={handleLogout}
          className="text-destructive hover:bg-muted/20 focus:text-destructive"
        >
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
