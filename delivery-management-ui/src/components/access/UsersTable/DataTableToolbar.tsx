import { Table } from '@tanstack/react-table';
import { Input } from '@/components/ui/input';
import { AppUser } from '@/models/app-user';
import { Search } from 'lucide-react';

interface DataTableToolbarProps {
  table: Table<AppUser>;
}

export function DataTableToolbar({ table }: Readonly<DataTableToolbarProps>) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          value={table.getState().globalFilter ?? ''}
          onChange={(event) => table.setGlobalFilter(event.target.value)}
          className="h-8 w-[150px] lg:w-[250px]"
        />
      </div>
    </div>
  );
}