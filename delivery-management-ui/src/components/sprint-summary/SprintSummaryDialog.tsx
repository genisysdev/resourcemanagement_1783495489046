import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SprintSummary, SprintSummaryFormData } from '@/models/sprint-summary';
import { Plus } from 'lucide-react';
import { getSprintsForProject } from '@/lib/api/sprint-summary';

interface SprintSummaryDialogProps {
  sprintSummary?: SprintSummary;
  onSave: (data: SprintSummaryFormData) => Promise<void>;
  trigger?: React.ReactNode;
  prjCode: string;
  prjName: string;
}

export function SprintSummaryDialog({ sprintSummary, onSave, trigger, prjCode, prjName }: SprintSummaryDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<SprintSummaryFormData>({
    prjCode: sprintSummary?.prjCode || prjCode,
    release: sprintSummary?.release || '',
    sprint: sprintSummary?.sprint || '',
    startDate: sprintSummary?.startDate || new Date(),
    endDate:  sprintSummary?.endDate || null as unknown as Date,
    userStoriesPlanned: sprintSummary?.userStoriesPlanned || 0,
    userStoriesCompleted: sprintSummary?.userStoriesCompleted || 0,
    storyPointsPlanned: sprintSummary?.storyPointsPlanned || 0,
    storyPointsCompleted: sprintSummary?.storyPointsCompleted || 0,
    estimatedHours: sprintSummary?.estimatedHours || 0,
    spentHours: sprintSummary?.spentHours || 0,
    remainingHours: sprintSummary?.remainingHours || 0,
    openBugs: sprintSummary?.openBugs || 0,
    backlogGrooming: sprintSummary?.backlogGrooming || '',
    remarks: sprintSummary?.remarks || '',
  });

  const [, setSprintSummaries] = useState<SprintSummary[]>([]);
  const isEditMode = !!sprintSummary;

  useEffect(() => {
    if (open) {
      const fetchSprintSummaries = async () => {
        try {
          const fetchedSprintSummaries = await getSprintsForProject(prjCode);
          setSprintSummaries(fetchedSprintSummaries);
        } catch (error) {
          console.error('Error fetching sprint summaries:', error);
        }
      };

      if (!sprintSummary) {
        setFormData({
          prjCode: '',
          release: '',
          sprint: '',
          startDate: null as unknown as Date,
          endDate: null as unknown as Date,
          userStoriesPlanned: 0,
          userStoriesCompleted: 0,
          storyPointsPlanned: 0,
          storyPointsCompleted: 0,
          estimatedHours: 0,
          spentHours: 0,
          remainingHours: 0,
          openBugs: 0,
          backlogGrooming: '',
          remarks: '',
        });
      } else {
        setFormData((prevData) => ({
          ...prevData,
          prjCode: sprintSummary.prjCode || prevData.prjCode,
        }));
      }

      fetchSprintSummaries();
    }
  }, [open, prjCode, sprintSummary]);

  // Automatically calculate remaining hours
 useEffect(() => {
  const estimated = parseInt(formData.estimatedHours.toString(), 10) || 0;
  const spent = parseInt(formData.spentHours.toString(), 10) || 0;
  const remaining = Math.max(estimated - spent, 0);

  setFormData((prev) => ({ ...prev, remainingHours: remaining }));
}, [formData.estimatedHours, formData.spentHours]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: name === 'startDate' || name === 'endDate' ? new Date(value) : value,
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
        Add Sprint Summary
      </Button>
    )}
  </DialogTrigger>
  <DialogContent className="lg:max-w-[750px] h-[85vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>{sprintSummary ? 'Edit Sprint Summary' : 'Add New Sprint Summary'}</DialogTitle>
    </DialogHeader>
    <span className="text-sm font-medium text-gray-600"><strong>Project Name : </strong>{prjName}</span>
    <form onSubmit={handleSubmit} className="space-y-5 mt-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="grid gap-2">
          <Label htmlFor="release">Release <span className="text-red-500">*</span></Label>
          <Input
            id="release"
            value={formData.release}
            onChange={(e) => setFormData({ ...formData, release: e.target.value })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="sprint">Sprint <span className="text-red-500">*</span></Label>
          <Input
            id="sprint"
            value={formData.sprint}
            onChange={(e) => setFormData({ ...formData, sprint: e.target.value })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="startDate">Start Date <span className="text-red-500">*</span></Label>
          <Input 
            name="startDate"
            type="date"
            value={formData.startDate ? new Date(formData.startDate).toISOString().slice(0, 10) : ""}
            onChange={handleChange}
            required={!isEditMode}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="endDate">End Date <span className="text-red-500">*</span></Label>
          <Input
            name="endDate"
            type="date"
            value={formData.endDate ? new Date(formData.endDate).toISOString().slice(0, 10) : ""}
            onChange={handleChange}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="userStoriesPlanned">User Stories Planned <span className="text-red-500">*</span></Label>
          <Input
            id="userStoriesPlanned"
            type="number"
            value={formData.userStoriesPlanned}
            onChange={(e) => setFormData({ ...formData, userStoriesPlanned: Number(e.target.value) })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="userStoriesCompleted">User Stories Completed <span className="text-red-500">*</span></Label>
          <Input
            id="userStoriesCompleted"
            type="number"
            value={formData.userStoriesCompleted}
            onChange={(e) => setFormData({ ...formData, userStoriesCompleted: Number(e.target.value) })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="storyPointsPlanned">Story Points Planned <span className="text-red-500">*</span></Label>
          <Input
            id="storyPointsPlanned"
            type="number"
            value={formData.storyPointsPlanned}
            onChange={(e) => setFormData({ ...formData, storyPointsPlanned: Number(e.target.value) })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="storyPointsCompleted">Story Points Completed <span className="text-red-500">*</span></Label>
          <Input
            id="storyPointsCompleted"
            type="number"
            value={formData.storyPointsCompleted}
            onChange={(e) => setFormData({ ...formData, storyPointsCompleted: Number(e.target.value) })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="estimatedHours">Estimated Hours <span className="text-red-500">*</span></Label>
          <Input
            id="estimatedHours"
            type="number"
            value={formData.estimatedHours}
            onChange={(e) => setFormData({ ...formData, estimatedHours: Number(e.target.value) })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="spentHours">Spent Hours <span className="text-red-500">*</span></Label>
          <Input
            id="spentHours"
            type="number"
            value={formData.spentHours}
            onChange={(e) => setFormData({ ...formData, spentHours: Number(e.target.value) })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="remainingHours">Remaining Hours <span className="text-red-500">*</span></Label>
          <Input
            id="remainingHours"
            type="number"
            value={formData.remainingHours}
            onChange={(e) => setFormData({ ...formData, remainingHours: Number(e.target.value) })}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="openBugs">Open Bugs <span className="text-red-500">*</span></Label>
          <Input
            id="openBugs"
            type="number"
            value={formData.openBugs}
            onChange={(e) => setFormData({ ...formData, openBugs: Number(e.target.value) })}
            required
          />
        </div>

        {/* <div className="grid gap-2 md:col-span-3">
          <Label htmlFor="backlogGrooming">Backlog Grooming <span className="text-red-500">*</span></Label>
          <Textarea
            id="backlogGrooming"
            value={formData.backlogGrooming}
            onChange={(e) => setFormData({ ...formData, backlogGrooming: e.target.value })}
            required
            className="break-words"
            style={{ whiteSpace: 'normal' }}
          />
        </div> */}

        {/* <div className="grid gap-2 md:col-span-3">
          <Label htmlFor="remarks">Remarks <span className="text-red-500">*</span></Label>
          <Textarea
            id="remarks"
            value={formData.remarks}
            onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            required
            className="break-words"
            style={{ whiteSpace: 'normal' }}
          />
        </div> */}
      </div>

      <div className="flex justify-end gap-3 mt-4">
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