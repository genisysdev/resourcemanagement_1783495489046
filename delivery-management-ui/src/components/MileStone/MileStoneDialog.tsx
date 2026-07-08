import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { MilestoneDialogProps } from '@/models/MileStone';
import { createMilestone, updateMilestoneById } from '@/lib/api/MileStone';
import { useTheme } from '../theme/theme-provider';
import { toast } from 'react-toastify';

interface MilestoneRecord {
    _id: string;
    milestone: string;
    plannedStartDate: string;
    plannedEndDate: string;
    actualStartDate: string;
    actualEndDate: string;
    status: string;
    comments: string;
}

interface UpdatedMilestoneDialogProps extends MilestoneDialogProps {
    setMilestones: React.Dispatch<React.SetStateAction<MilestoneRecord[]>>;
}

const MilestoneDialog = ({ 
    isOpen, 
    setIsOpen, 
    projectCode, 
    milestone, 
    updateMileStone, 
    setMilestones 
}: UpdatedMilestoneDialogProps) => {
 useTheme();
    const [formData, setFormData] = useState({
        milestone: "",
        plannedStartDate: '',
        plannedEndDate: '',
        actualStartDate: '',
        actualEndDate: '',
        status: '',
        comments: ''
    });

    const [errors, setErrors] = useState({
        milestone: '',
        plannedStartDate: '',
        plannedDates: '',
        actualDates: ''
    });

    console.log(milestone, 'milestone');

    useEffect(() => {
        if (milestone && updateMileStone) {
            const formatDate = (date: string | Date) => {
                const d = new Date(date);
                return d.toISOString().split('T')[0];
            };

            const editFormData = {
                ...milestone,
                plannedStartDate:milestone.plannedStartDate ? formatDate(milestone.plannedStartDate) :'',
                plannedEndDate:milestone.plannedEndDate ? formatDate(milestone.plannedEndDate) :'',
                actualStartDate: milestone.actualStartDate ? formatDate(milestone.actualStartDate) : '',
                actualEndDate: milestone.actualEndDate ? formatDate(milestone.actualEndDate) : '',
            };

            delete (editFormData as any)._id;
            delete (editFormData as any).createdAt;
            delete (editFormData as any).updatedAt;

            setFormData(editFormData);
        } else if (!updateMileStone) {
            resetForm();
        }
    }, [milestone, updateMileStone]);

    const statusOptions = [
        'On Track',
        'At Risk',
        'Off Track',
        'In Progress',
        'Completed',
        'Not Started',
    ];

    const validateDates = (updatedFormData: typeof formData) => {
        const newErrors = { ...errors };

        newErrors.plannedDates = '';
        newErrors.actualDates = '';

        if (updatedFormData.plannedStartDate && updatedFormData.plannedEndDate) {
            if (new Date(updatedFormData.plannedEndDate) < new Date(updatedFormData.plannedStartDate)) {
                newErrors.plannedDates = 'Planned end date cannot be earlier than planned start date';
            }
        }

        if (updatedFormData.actualStartDate && updatedFormData.actualEndDate) {
            if (new Date(updatedFormData.actualEndDate) < new Date(updatedFormData.actualStartDate)) {
                newErrors.actualDates = 'Actual end date cannot be earlier than actual start date';
            }
        }

        setErrors(newErrors);
        return !newErrors.plannedDates && !newErrors.actualDates;
    };

    const validateMandatoryFields = (data: typeof formData) => {
        const newErrors = { ...errors };
        let isValid = true;

        newErrors.milestone = '';
        newErrors.plannedStartDate = '';

        if (!data.milestone.trim()) {
            newErrors.milestone = 'Milestone is required';
            isValid = false;
        }

        if (!data.plannedStartDate) {
            newErrors.plannedStartDate = 'Planned start date is required';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleInputChange = (e: { target: { name: any; value: any; }; }) => {
        const { name, value } = e.target;
        const updatedFormData = {
            ...formData,
            [name]: value
        };

        setFormData(updatedFormData);
        
        if (name === 'milestone' && errors.milestone) {
            setErrors(prev => ({ ...prev, milestone: '' }));
        }
        if (name === 'plannedStartDate' && errors.plannedStartDate) {
            setErrors(prev => ({ ...prev, plannedStartDate: '' }));
        }

        console.log(formData,'this is fromm formdata')
        console.log(updatedFormData, 'this is frm updated')

        if (name.includes('Date')) {
            validateDates(updatedFormData);
        }
    };

    const handleStatusChange = (value: any) => {
        setFormData(prev => ({
            ...prev,
            status: value
        }));
    };

    const resetForm = () => {
        setFormData({
            milestone: "",
            plannedStartDate: '',
            plannedEndDate: '',
            actualStartDate: '',
            actualEndDate: '',
            status: '',
            comments: ''
        });
        setErrors({
            milestone: '',
            plannedStartDate: '',
            plannedDates: '',
            actualDates: ''
        });
    };

    const handleSave = async () => {
        const isMandatoryValid = validateMandatoryFields(formData);
        const isDatesValid = validateDates(formData);

        if (!isMandatoryValid || !isDatesValid) {
            if (!formData.milestone.trim()) {
                toast.error('Please enter a milestone');
            }
            if (!formData.plannedStartDate) {
                toast.error('Please select a planned start date');
            }
            if (!isDatesValid) {
                toast.error('Please fix the date validation errors');
            }
            return;
        }
        
        try {
            const requestPayload = { ...formData, prjCode: projectCode };

            if (updateMileStone && milestone?._id) {
                const response = await updateMilestoneById(requestPayload, milestone._id);
                console.log(response, 'milestone updated');
                
                if (response) {
                    setMilestones(prevMilestones => 
                        prevMilestones.map(m => 
                            m._id === milestone._id 
                                ? { ...response, _id: milestone._id } 
                                : m
                        )
                    );
                    toast.success('Milestone updated successfully!');
                }
            } else {
                const response = await createMilestone(requestPayload);
                console.log(response, 'milestone created');

                if (response) {
                    setMilestones(prevMilestones => [...prevMilestones, response]);
                    toast.success('Milestone created successfully!');
                }
            }
            resetForm();
            setIsOpen(false);

        } catch (error) {
            console.log(error, 'failed to save milestone');
            toast.error(updateMileStone ? 'Failed to update milestone. Please try again.' : 'Failed to create milestone. Please try again.');
        }
    };

    const handleCancel = () => {
        resetForm();
        setIsOpen(false);
    };
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="w-full lg:max-w-[550px] h-[90vh] overflow-y-auto scrollbar-hide"
                style={{
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    margin: '0'
                }}>
                <DialogHeader >
                    <DialogTitle className="text-base font-semibold px-4">
                        {updateMileStone ? 'Update Milestone' : 'Create Milestone'}
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-0 py-1 px-4 flex-1 overflow-y-auto scrollbar-hide"
                    style={{
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none'
                    }}>
                    <style dangerouslySetInnerHTML={{
                        __html: `
                                .scrollbar-hide::-webkit-scrollbar {
                                    display: none;
                                }
                                .scrollbar-hide {
                                    -ms-overflow-style: none;
                                    scrollbar-width: none;
                                }
                            `
                    }} />
                    <div className="space-y-1">
                        <Label htmlFor="milestone" className="text-xs font-medium">
                            Milestone <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            id="milestone"
                            name="milestone"
                            value={formData.milestone}
                            onChange={handleInputChange}
                            placeholder="Enter Milestone..."
                            className={`resize-none text-xs h-16 focus:ring-2 ${errors.milestone ? 'border-red-500' : ''}`}
                            rows={2}
                        />
                        {errors.milestone && (
                            <div className="text-red-500 text-xs mt-1 px-1">
                                {errors.milestone}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <Label htmlFor="plannedStartDate" className="text-xs font-medium">
                                Planned Start Date <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="date"
                                id="plannedStartDate"
                                name="plannedStartDate"
                                value={formData.plannedStartDate}
                                onChange={handleInputChange}
                                className={`focus:ring-2 text-xs h-8 ${errors.plannedStartDate || errors.plannedDates ? 'border-red-500' : ''}`}
                            />
                            {errors.plannedStartDate && (
                                <div className="text-red-500 text-xs mt-1 px-1">
                                    {errors.plannedStartDate}
                                </div>
                            )}
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="plannedEndDate" className="text-xs font-medium">
                                Planned End Date 
                            </Label>
                            <Input
                                type="date"
                                id="plannedEndDate"
                                name="plannedEndDate"
                                value={formData.plannedEndDate}
                                onChange={handleInputChange}
                                className={`focus:ring-2 text-xs h-8 ${errors.plannedDates ? 'border-red-500' : ''}`}
                            />
                        </div>
                    </div>

                    {errors.plannedDates && (
                        <div className="text-red-500 text-xs mt-1 px-1">
                            {errors.plannedDates}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <Label htmlFor="actualStartDate" className="text-xs font-medium">
                                Actual Start Date
                            </Label>
                            <Input
                                type="date"
                                id="actualStartDate"
                                name="actualStartDate"
                                value={formData.actualStartDate}
                                onChange={handleInputChange}
                                className={`focus:ring-2 text-xs h-8 ${errors.actualDates ? 'border-red-500' : ''}`}
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="actualEndDate" className="text-xs font-medium">
                                Actual End Date
                            </Label>
                            <Input
                                type="date"
                                id="actualEndDate"
                                name="actualEndDate"
                                value={formData.actualEndDate}
                                onChange={handleInputChange}
                                className={`focus:ring-2 text-xs h-8 ${errors.actualDates ? 'border-red-500' : ''}`}
                            />
                        </div>
                    </div>

                    {errors.actualDates && (
                        <div className="text-red-500 text-xs mt-1 px-1">
                            {errors.actualDates}
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                    <Label className="text-xs font-medium whitespace-nowrap mt-4">
                        Status
                    </Label>
                    <Select value={formData.status} onValueChange={handleStatusChange}>
                        <SelectTrigger className="text-xs h-8 focus:ring-2 w-36 mt-4">
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            {statusOptions.map(status => (
                                <SelectItem
                                    key={status}
                                    value={status}
                                    className="text-xs"
                                >
                                    {status}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                    <div className="space-y-1">
                        <Label htmlFor="comments" className="text-xs font-medium">
                            Comments
                        </Label>
                        <Textarea
                            id="comments"
                            name="comments"
                            value={formData.comments}
                            onChange={handleInputChange}
                            placeholder="Enter any additional comments..."
                            className="resize-none text-xs h-16 focus:ring-2"
                            rows={2}
                        />
                    </div>
                </div>

                <DialogFooter className="flex flex-row justify-end space-x-2 pt-2 px-2 pb-2">
                    <Button
                        variant="outline"
                        onClick={handleCancel}
                        className="text-xs h-8 px-4"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        className="text-xs h-8 px-4 bg-black text-white hover:bg-black"
                    >
                        {updateMileStone ? 'Update' : 'Save'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default MilestoneDialog;