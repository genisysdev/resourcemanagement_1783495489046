import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { toast, ToastContainer } from 'react-toastify';
import { getProjects } from '@/lib/api/projects';
import { deleteCapacity, getCombinedCapacity, saveCapacity, updateCapacity } from '@/lib/api/capacity-tracker';
import { CapacityTracker, CapacityTrackerFormData } from '@/models/capacity-tracker';
import { CapacityTrackerDialog } from './CapacityTrackerDialog';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { YEARS, MONTHS } from "@/lib/enum/capacityEnum";
import { Label } from '@/components/ui/label';
import { Allocation } from '@/models/allocation';
import { Project } from '@/models/project';
import { ColumnsType } from 'antd/es/table';
import { Table } from 'antd';
import { RefreshCw, Edit, Trash2, } from "lucide-react";

interface CapacityTrackerListProps {
    selectedProjectName: string;
}

export function CapacityTrackerList({ selectedProjectName }:
     CapacityTrackerListProps) {
    const [capacity, setCapacity] = useState<CapacityTracker[]>([]);
    const [allocations, setAllocations] = useState<Allocation[]>([]);
    const [projectNames, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        project: '',
        year: '',
        month: '',
    });

    const capacityWithSource = capacity.map(emp => ({
        ...emp,
        source: 'Capacity',
        billableHours: emp.billableHours || 0,
        holidays: emp.holidays || 0,
        plannedLeaves: emp.plannedLeaves || 0,
        plannedHours: emp.plannedHours || 0,
        unPlannedLeaves: emp.unPlannedLeaves || 0,
        actualHours: emp.actualHours || 0,
        variance: emp.variance || 0,
        varience: emp.variance !== undefined
        ? emp.variance
        : (emp.actualHours || 0)- (emp.plannedHours || 0)
    }));

    const filteredAllocations = allocations.filter(emp => !capacity.some(c => c.genisysId === emp.genisysId));

    const allocationsWithSource = filteredAllocations.map(emp => ({
        ...emp,
        source: 'Allocations',
        billableHours: 0,
        holidays: 0,
        plannedLeaves: 0,
        plannedHours: 0,
        unPlannedLeaves: 0,
        actualHours: 0,
        variance: 0,
        project: '',
        month: '',
        year: '',
        displayName: '',
        genisysId: '',
        id: '',
    }));

    const combinedData = [...capacityWithSource, ...allocationsWithSource];

    useEffect(() => {
        loadProjects();
        if (formData.project || formData.month || formData.year) {
            loadCapacity();
        }
    }, [formData]);

    useEffect(() => {
        if (selectedProjectName) {
            setFormData((prev) => ({ ...prev, project: selectedProjectName }));
        }
    }, [selectedProjectName]);

    const loadCapacity = async () => {
        setLoading(true);
        try {
            const data = await getCombinedCapacity(formData);
            setCapacity(data || []);
        } catch (error) {
            console.error('Failed to load capacity:', error);
            setCapacity([]);
        } finally {
            setLoading(false);
        }
    };

    const loadProjects = async () => {
        try {
            const data = await getProjects();
            setProjects(data);
        } catch (error) {
            console.error('Failed to load projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        setFormData((prev) => ({
            ...prev,
            month: '',
            year: '',
            project: selectedProjectName
        }));
        setCapacity([]);
        setAllocations([]);
    };

    const handleSave = async (data: CapacityTrackerFormData) => {
        try {
            await saveCapacity(data);
            toast.success('Employee capacity saved successfully!', { style: { fontSize: '12px' } });
            loadCapacity();
        } catch (error: any) {
            console.error('Error while saving employee capacity:', error.response?.data.message);
            console.dir(error, { depth: null });

            if (error.response && error.response.status === 400) {
                const message = error.response.data?.message || 'Bad Request';
                toast.error(message, { style: { fontSize: '12px' } });
            } else {
                toast.error('Failed to save capacity. Please try again.', { style: { fontSize: '12px' } });
            }
        }
    };
    const handleUpdate = async (data: CapacityTrackerFormData): Promise<void> => {
        try {
            const genisysId = data.genisysId;

            if (!genisysId) {
                throw new Error('GenisysId is required for updating capacity');
            }
            await updateCapacity(genisysId, data);
            toast.success('Employee capacity updated successfully!', {
                style: { fontSize: '12px' }
            });
            try {
                await loadCapacity();
            } catch (loadError) {
                console.error('Error loading capacity after update:', loadError);
            }

        } catch (error: any) {
            console.error('Error while updating employee capacity:', error.response?.data?.message || error.message);
            console.dir(error, { depth: null });

            if (error.response && error.response.status === 400) {
                const message = error.response.data?.message || 'Bad Request';
                toast.error(message, { style: { fontSize: '12px' } });
            } else {
                toast.error('Failed to update capacity. Please try again.', {
                    style: { fontSize: '12px' }
                });
            }
        }
    };
    const handleDelete = async (record: CapacityTracker): Promise<void> => {
        try {
            const genisysId = record.genisysId;

            if (!genisysId) {
                throw new Error('GenisysId is required for deleting capacity');
            }
            const confirmDelete = window.confirm(
                `Are you sure you want to delete capacity for ${record.displayName}?`
            );
            if (!confirmDelete) {
                return;
            }
            await deleteCapacity(genisysId);
            toast.success('Employee capacity deleted successfully!', {
                style: { fontSize: '12px' }
            });
            loadCapacity();
        } catch (error: any) {
            console.error('Error while deleting employee capacity:', error.response?.data?.message || error.message);
            console.dir(error, { depth: null });

            if (error.response && error.response.status === 400) {
                const message = error.response.data?.message || 'Bad Request';
                toast.error(message, { style: { fontSize: '12px' } });
            } else if (error.response && error.response.status === 404) {
                toast.error('Employee capacity not found.', {
                    style: { fontSize: '12px' }
                });
            } else {
                toast.error('Failed to delete capacity. Please try again.', {
                    style: { fontSize: '12px' }
                });
            }
        }
    };
    const nestedColumns: ColumnsType<CapacityTracker> = [
        {
            title: "S.no",
            key: "index",
            render: (_text, _record, index) => index + 1,
            align: 'center',
        },
        {
            title: "Resource Name",
            dataIndex: "displayName",
            key: "source",
            render: (source: string) => source,
            sorter: (a, b) => a.displayName.localeCompare(b.displayName),
            sortDirections: ['ascend', 'descend'],
            align: 'center'
        },
        {
            title: "Billable Hours (SOW)",
            dataIndex: "billableHours",
            key: "billableHours",
            render: (text: number) => `${text} hrs`,
            sorter: (a, b) => a.billableHours - b.billableHours,
            align: 'center'
        },
        {
            title: <>Planned Hours<br />(Minus holidays, leaves)</>,
            dataIndex: "plannedHours",
            key: "plannedHours",
            render: (text: number) => `${text} hrs`,
            sorter: (a, b) => a.plannedHours - b.plannedHours,
            align: "center"
            },
        {
            title: <>Actual Hours<br /> (Minus unplanned leaves)</>,
            dataIndex: "actualHours",
            key: "actualHours",
            render: (text: number) => `${text} hrs`,
            sorter: (a, b) => a.actualHours - b.actualHours,
            align: 'center'
        },
        {
            title: "Variance",
            dataIndex: "variance",
            key: "variance",
            render: (text: number | undefined | null, record: CapacityTracker) => {
                const varianceValue = text !== undefined && text !== null 
                    ? text 
                    : (record.actualHours || 0) - (record.plannedHours || 0);
                const displayValue = Math.abs(varianceValue);
                return `${displayValue} hrs`;
            },
            sorter: (a, b) => {
                const aVariance = a.variance !== undefined ? a.variance : (a.actualHours || 0) - (a.plannedHours || 0);
                const bVariance = b.variance !== undefined ? b.variance : (b.actualHours || 0) - (b.plannedHours || 0);
                return Math.abs(aVariance) - Math.abs(bVariance);
            },
            align: 'center'
        },
        {
            title: "Action",
            key: "Action",
            render: (_text: number, record: any) => (
                <div style={{ display: 'flex', gap: '8px' }}>
                    <CapacityTrackerDialog
                        combinedData={record}
                        isNewEmployee={false}
                        onSave={handleUpdate}
                        projectNames={projectNames}
                        trigger={
                            <Edit
                                size={16}
                                style={{ cursor: 'pointer', color: '#1890ff' }}
                            />
                        }
                    />
                    <Trash2
                        size={16}
                        style={{ cursor: 'pointer', color: '#ff4d4f' }}
                        onClick={() => handleDelete(record)}
                    />
                </div>
            )
        }
    ];
    return (
        <>
            <div>
                <ToastContainer />
                <div className="flex space-x-12 justify-end">
                    <div className="flex items-center gap-2">
                        <Label htmlFor="month">Month</Label>
                        <Select
                            value={formData.month}
                            onValueChange={(value) => setFormData((prev) => ({ ...prev, month: value }))}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select Month" />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(MONTHS).map(([key, value]) => (
                                    <SelectItem key={key} value={value}>
                                        {key}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Label htmlFor="year">Year</Label>
                        <Select
                            value={formData.year}
                            onValueChange={(value) => setFormData((prev) => ({ ...prev, year: value }))}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select Year" />
                            </SelectTrigger>
                            <SelectContent>
                                {YEARS.map((year, index) => (
                                    <SelectItem key={index} value={year.toString()}>
                                        {year}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-end space-x-12">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={handleRefresh}
                            className="h-10 w-10"
                            title="Refresh"
                        >
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                        <div>
                            <CapacityTrackerDialog
                                onSave={handleSave}
                                isNewEmployee={true}
                                projectNames={projectNames}
                            />
                        </div>
                    </div>

                </div>

                {!formData.project && !formData.month && !formData.year ? (
                    <div className="text-center w-full mt-4">
                        <h1 className="font-bold text-sm italic text-muted-foreground p-2">Please select a project, year, and month to view capacity tracker data.</h1>
                    </div>

                ) : loading ? (
                    <div className="text-center mt-4">Loading...</div>
                ) : combinedData.length === 0 ? (
                            <div className="text-center mt-4 text-muted-foreground">No data found.</div>
                ) : (
                    <div className="overflow-x-auto w-full mt-5">
                        <div className="flex justify-between items-center">
                            <Table className="mt-6 overflow-hidden bg-white border rounded-lg border-radius-md shadow-sm" dataSource={capacity} columns={nestedColumns} pagination={false} style={{ width: "100%", tableLayout: "auto" }} />
                        </div>
                    </div>
                )}

            </div>
            </>
    );
}