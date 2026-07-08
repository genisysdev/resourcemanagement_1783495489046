import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Risk, RiskFormData } from '@/models/risk';
import { Plus } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DEPENDENCY_STATUS } from '@/lib/enum/riskEnum';
import { getRiskStatus } from '@/lib/utils/riskUtils';
import { autoResize } from '@/lib/utils/functions';

interface RiskDialogProps {
  risk?: Risk;
  onSave: (data: RiskFormData) => Promise<void>;
  trigger?: React.ReactNode;
  Pname: string;
  Pcode:string,
  Pid:string
}

export function RiskDialog({ risk, onSave, trigger,Pname,Pcode,Pid }: RiskDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    dateRaised: risk?.dateRaised? risk.dateRaised.split('T')[0] : new Date().toISOString().split('T')[0], // Format to YYYY-MM-DD
    riskType: risk?.riskType || '',
    description: risk?.description || '',
    impactLevel: risk?.impactLevel || 0,
    probabilityLevel: risk?.probabilityLevel || 0,
    mitigationAction: risk?.mitigationAction || '',
    contingencyPlan : risk?.contingencyPlan || '',
    update: risk?.update || '',
    status: risk?.status !== undefined ? (risk.status as DEPENDENCY_STATUS) : DEPENDENCY_STATUS.Open
  });

  // Automatically calculate riskScore
  useEffect(() => {
    const impact : number = formData.impactLevel;
    const probability : number = formData.probabilityLevel;
    const score : number = impact * probability;
    setFormData((prev) => ({ ...prev, riskScore: score }));
  }, [formData.impactLevel, formData.probabilityLevel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(formData.impactLevel < 1 || formData.impactLevel > 5) {
      toast.error('Impact Level must be between 1 and 5.');
      return;
    }else if(formData.probabilityLevel < 1 || formData.probabilityLevel > 5) {
      toast.error('Probability Level must be between 1 and 5.');
      return;
    }
    if(
      !formData.riskType || 
      !formData.description || 
      !formData.mitigationAction || 
      !formData.contingencyPlan ||
      !formData.update ||
      !formData.status ||
      !formData.dateRaised ||
      !formData.impactLevel ||
      !formData.probabilityLevel 
    ) {
      toast.error('Please fill in all required fields.'); 
      return;
    }

    const submitData : RiskFormData = {
      ...formData , 
      status : formData.status,
      prjName:Pname,
      prjCode:Pcode,
      prjId:Pid
    }
    await onSave(submitData);
    setOpen(false);
  };

  const handleInputChange = (field: keyof typeof formData, value: string ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    {trigger || (
      <Button>
        <Plus className="h-4 w-4 mr-2" />
        Add Risk
      </Button>
    )}
  </DialogTrigger>
  <DialogContent className="lg:max-w-[775px] h-[85vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>{risk ? 'Edit Risk' : 'Add New Risk'}</DialogTitle>
    </DialogHeader>

    <span className="text-sm font-medium text-gray-600"><strong>Project Name : </strong>{Pname}</span>

    <form onSubmit={handleSubmit} className="space-y-1 mt-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Row 1: Full Width */}
        <div className="md:col-span-3">
          <Label htmlFor="riskDescription">Risk Description<span className="text-red-500">*</span></Label>
          <Textarea
            ref={(el) => {autoResize(el);}}
            onInput={(e) => {autoResize(e.target as HTMLTextAreaElement)}}
            id="riskDescription"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
          />
        </div>

        {/* Row 2: Status, Date Raised, Risk Type */}
        <div>
          <Label htmlFor="status">Status<span className="text-red-500">*</span></Label>
          <Select
            value={formData.status?.toString() || DEPENDENCY_STATUS.Open.toString()}
            onValueChange={(value) => handleInputChange('status', value)}
            required
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(DEPENDENCY_STATUS)
                .filter((value) => typeof value === 'number')
                .map((value) => (
                  <SelectItem key={value} value={value.toString()}>
                    {getRiskStatus(value)}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="dateRaised">Date Raised</Label>
          <Input
            id="dateRaised"
            type="date"
            value={formData.dateRaised}
            onChange={(e) => setFormData({ ...formData, dateRaised: e.target.value })}
            required
          />
        </div>

        <div>
          <Label htmlFor="riskType">Risk Type<span className="text-red-500">*</span></Label>
          <Select
            value={formData.riskType}
            onValueChange={(value) => setFormData({ ...formData, riskType: value })}
            required
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Risk Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="External risk">External risk</SelectItem>
              <SelectItem value="Organizational risk">Organizational risk</SelectItem>
              <SelectItem value="Technical risks">Technical risks</SelectItem>
              <SelectItem value="Project Management risks">Project Management risks</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Row 3: Impact, Probability, Score */}
        <div>
          <Label htmlFor="impactLevel">
            Impact Level
            <span className="text-[10px] text-gray-500">&nbsp;(low - 1 & high - 5)</span>

            <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.impactLevel?.toString()}
            onValueChange={(value) => setFormData({ ...formData, impactLevel: Number(value) })}
            required
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Impact Level" />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((level) => (
                <SelectItem key={level} value={level.toString()}>
                  {level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>


        <div>
        <Label htmlFor="probabilityLevel">
          Probability Level
          <span className="text-[10px] text-gray-500">&nbsp;(low - 1 & high - 5)</span>
          <span className="text-red-500">*</span>
        </Label>
          <Select
            value={formData.probabilityLevel?.toString()}
            onValueChange={(value) => setFormData({ ...formData, probabilityLevel: Number(value) })}
            required
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Probability Level" />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((level) => (
                <SelectItem key={level} value={level.toString()}>
                  {level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>


        <div>
          <Label htmlFor="riskScore">Risk Score</Label>
          <Input
            id="riskScore"
            type="number"
            value={formData.impactLevel * formData.probabilityLevel}
            readOnly
            className="bg-gray-100 cursor-not-allowed"
          />
        </div>

        {/* Mitigation Action: Full Width */}
        <div className="md:col-span-3">
          <Label htmlFor="mitigationAction">Mitigation Action<span className="text-red-500">*</span></Label>
          <Textarea
            ref={(el) => {autoResize(el);}}
            onInput={(e) => {autoResize(e.target as HTMLTextAreaElement)}}
            id="mitigationAction"
            value={formData.mitigationAction}
            onChange={(e) => setFormData({ ...formData, mitigationAction: e.target.value })}
            required
          />
        </div>

        <div className="md:col-span-3">
          <Label htmlFor="contingencyPlan">Contingency plan<span className="text-red-500">*</span></Label>
          <Textarea
            ref={(el) => {autoResize(el);}}
            onInput={(e) => {autoResize(e.target as HTMLTextAreaElement)}}
            id="contingencyPlan"
            value={formData.contingencyPlan}
            onChange={(e) => setFormData({ ...formData, contingencyPlan: e.target.value })}
            required
          />
        </div>

        {/* Spacer for alignment if needed */}
        <div className="md:col-span-2"></div>

        {/* Update/Comment: Full Width */}
        <div className="md:col-span-3">
          <Label htmlFor="updateOrComment">Update/Comment<span className="text-red-500">*</span></Label>
          <Textarea
            ref={(el) => {autoResize(el);}}
            onInput={(e) => {autoResize(e.target as HTMLTextAreaElement)}}
            id="updateOrComment"
            value={formData.update}
            onChange={(e) => setFormData({ ...formData, update: e.target.value })}
            required
          />
        </div>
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