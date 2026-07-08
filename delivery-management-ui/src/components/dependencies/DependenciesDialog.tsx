import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import { Dependency, DependencyFormData } from '@/models/dependencies';
import { Plus } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { getDependenciesByProject } from '@/lib/api/dependencies';
import { DEPENDENCY_STATUS } from '@/lib/enum/dependencyEnum';
import { getDependencyStatus } from '@/lib/utils/dependencyUtils';
import { autoResize } from '@/lib/utils/functions';

interface DependencyDialogProps {
  dependency?: Dependency;
  onSave: (data: DependencyFormData) => Promise<void>;
  trigger?: React.ReactNode;
  prjCode: string;
  prjName: string;
}

export function DependencyDialog({ dependency, onSave, trigger, prjCode, prjName }: DependencyDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<DependencyFormData>({
    dependencyDescription: dependency?.dependencyDescription || '',
    owner: dependency?.owner || '',
    status: dependency?.status !== undefined ? (dependency.status as DEPENDENCY_STATUS) : DEPENDENCY_STATUS.Open,
    prjCode: dependency?.prjCode || prjCode,
    createdDate: dependency?.createdDate || new Date(),
    closedDate: dependency?.closedDate || null as unknown as Date,
    estimatedTimeOfArrival: dependency?.estimatedTimeOfArrival || null as unknown as Date,
  });

  const [, setDependencies] = useState<Dependency[]>([]);
  const isEditMode = !!dependency;

  useEffect(() => {
    if (open) {
      const fetchDependencies = async () => {
        try {
          const fetchedDependencies = await getDependenciesByProject(prjCode);
          setDependencies(fetchedDependencies);
        } catch (error) {
          console.error('Error fetching dependencies:', error);
        }
      };

    if (!dependency) {
      setFormData({
        dependencyDescription: '',
        owner: '',
        status: DEPENDENCY_STATUS.Open,
        prjCode,
        createdDate: new Date(),
        closedDate: null as unknown as Date,
        estimatedTimeOfArrival: null as unknown as Date,
      });
    } else if (dependency) {
      setFormData((prevData) => ({
        ...prevData,
        prjCode: dependency.prjCode || prevData.prjCode,
      }));
    }
    fetchDependencies();
  }
  }, [open, dependency, prjCode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: name === 'createdDate' || name === 'closedDate' ? new Date(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ ...formData, prjCode });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Dependency
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="lg:max-w-[750px]">
        <DialogHeader>
          <DialogTitle>{dependency ? 'Edit Dependency' : 'Add New Dependency'}</DialogTitle>
        </DialogHeader>
        <span className="text-sm font-medium text-gray-600">{prjName}</span>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="dependencyDescription" className="block">
                Dependency Description<span className="text-red-500">*</span>
              </Label>
              <Textarea
                ref={(el) => {autoResize(el);}}
                onInput={(e) => {autoResize(e.target as HTMLTextAreaElement)}}
                id="dependencyDescription"
                value={formData.dependencyDescription}
                onChange={(e) => setFormData({ ...formData, dependencyDescription: e.target.value })}
                required
                className="break-words"
                style={{ whiteSpace: 'normal' }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="owner">
                Owner<span className="text-red-500">*</span>
              </Label>
              <Input
                id="owner"
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="status">
                Status<span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.status?.toString() || DEPENDENCY_STATUS.Open.toString()}
                onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(DEPENDENCY_STATUS)
                    .filter((value) => typeof value === 'number')
                    .map((value) => (
                      <SelectItem key={value} value={value.toString()}>
                        {getDependencyStatus(value)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Fixed Grid for Dates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="createdDate">
                  Created Date<span className="text-red-500">*</span>
                </Label>
                <Input
                  name="createdDate"
                  type="date"
                  value={formData.createdDate ? new Date(formData.createdDate).toISOString().slice(0, 10) : ""}
                  onChange={handleChange}
                  required={!isEditMode}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="closedDate">Closed Date</Label>
                <Input
                  name="closedDate"
                  type="date"
                  onChange={handleChange}
                  value={formData.closedDate ? new Date(formData.closedDate).toISOString().slice(0, 10) : ""}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="estimatedTimeOfArrival">Estimated Time of Arrival</Label>
                <Input
                  name="estimatedTimeOfArrival"
                  type="date"
                  onChange={handleChange}
                  value={formData.estimatedTimeOfArrival ? new Date(formData.estimatedTimeOfArrival).toISOString().slice(0, 10) : ""}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}