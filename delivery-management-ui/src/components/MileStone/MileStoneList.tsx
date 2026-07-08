import { useState, useEffect, useMemo } from 'react';
import { Table, Space, Tooltip } from 'antd';
import { Button } from '@/components/ui/button';
import { Edit, Plus, Trash2 } from 'lucide-react';
import MilestoneDialog from './MileStoneDialog';
import { getMilestones, getMilestoneById, deleteMilestone } from '@/lib/api/MileStone';
import { toast } from 'react-toastify';
import { useTheme } from '../theme/theme-provider';;
import { FilterDropdownProps } from 'antd/es/table/interface';
import { ColumnsType } from 'antd/es/table';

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

interface MileDtoneListProps {
    selectedProjectName: string;
    selectedProjectCode: string
}

const MilestoneList = ({ selectedProjectName, selectedProjectCode }: MileDtoneListProps) => {
    const [milestones, setMilestones] = useState<MilestoneRecord[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [editingMilestone, setEditingMilestone] = useState<MilestoneRecord | null>(null);
    const [selectedStatusFilter, setSelectedStatusFilter] = useState<string[]>([]);
    const [updateMileStone, setUpdateMileStone] = useState<boolean>(false);

    const uniqueStatusOptions = useMemo(() => {
        const statusSet = new Set<string>();

        milestones.forEach((item: MilestoneRecord) => {
            if (item.status) {
                statusSet.add(item.status);
            }
        });

        return Array.from(statusSet).map((status: string) => ({
            value: status,
            label: status
        }));
    }, [milestones]);

    useEffect(() => {
        if (selectedProjectCode) {
            fetchMilestones(selectedProjectCode);
        }
    }, [selectedProjectCode]);

    const fetchMilestones = async (prjCode = '', status = '') => {
        setLoading(true);
        try {
            const data = await getMilestones(prjCode, status);
            // console.log(data, "null data")
            setMilestones(data);
        } catch (error) {
            console.error('Error fetching milestones:', error);
            toast.error('Failed to fetch milestones');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = async (record: MilestoneRecord) => {
        console.log('record', record);
        try {
            const milestoneDetails = await getMilestoneById(record._id);
            setEditingMilestone(milestoneDetails || record);
            setUpdateMileStone(true);
            setIsOpen(true);
        } catch (error) {
            console.error('Error fetching milestone details:', error);
            setEditingMilestone(record);
            setUpdateMileStone(true);
            setIsOpen(true);
            toast.error('Failed to fetch milestone details');
        }
    };

   const formatDate = (date: string | Date) => {
    if (!date || date === '' || date === null || date === undefined) {
        return '';
    }
    const d = new Date(date);
    if (isNaN(d.getTime())) {
        return '';
    }
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    
    console.log(`${day}-${month}-${year}`, 'date formatted');
    return `${day}-${month}-${year}`;
};

    const handleDelete = async (record: MilestoneRecord) => {
        const confirmed = window.confirm('Are you sure you want to delete this milestone?');
        if (!confirmed) return;

        try {
            await deleteMilestone(record._id);
            setMilestones(prev => prev.filter(milestone => milestone._id !== record._id));
            toast.success('Milestone deleted successfully!');
        } catch (error) {
            console.error('Error deleting milestone:', error);
            toast.error('Failed to delete milestone');
        }
    };

    const handleSaveMilestone = async () => {
        setIsOpen(false);
        setEditingMilestone(null);
        setUpdateMileStone(false);
    };

    const handleAddNew = () => {
        setEditingMilestone(null);
        setUpdateMileStone(false);
        setIsOpen(true);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'On Track':
                return 'bg-yellow-100 text-yellow-800';
            case 'At Risk':
                return 'bg-orange-100 text-orange-800';
            case 'Off Track':
                return 'bg-red-100 text-red-800';
            case 'In Progress':
                return 'bg-blue-100 text-blue-800';
            case 'Completed':
                return 'bg-green-100 text-green-800';
            case 'Not Started':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-slate-100 text-slate-800';
        }
    };

    const columns: ColumnsType<MilestoneRecord> = [
          
        {
            title: "Milestone",
            dataIndex: "milestone",
            key: "milestone",
            align: 'center' as const,
            width: 200,
            ellipsis: true,
            render: (text: string) => (
                <Tooltip
                placement="bottom"
                title={<div dangerouslySetInnerHTML={{ __html: text?.replace(/\n/g, '<br />') }} />}
                >
                <div style={{ whiteSpace: 'pre-line', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', }}>
                    {text}
                </div>
                </Tooltip>
            ),
            },
        {
            title: 'Planned Start Date',
            dataIndex: 'plannedStartDate',
            key: 'plannedStartDate',
            align: 'center' as const,
            width: 140,
            render: (date: string) => formatDate(date) || '-',
        },
        {
            title: 'Planned End Date',
            dataIndex: 'plannedEndDate',
            key: 'plannedEndDate',
            align: 'center' as const,
            width: 140,
            render: (date: string) => formatDate(date)  || '-',
        },
        {
            title: 'Actual Start Date',
            dataIndex: 'actualStartDate',
            key: 'actualStartDate',
            align: 'center' as const,
            width: 140,
            render: (date: string) => formatDate(date)  || '-',
        },
        {
            title: 'Actual End Date',
            dataIndex: 'actualEndDate',
            key: 'actualEndDate',
            align: 'center' as const,
            width: 140,
            render: (date: string) => formatDate(date)  || '-',
        },
       {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            align: 'center' as const,
            render: (status: string) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                {status}
                </span>
            ),
            filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
                const { theme } = useTheme();
                const isDark = theme === 'dark';

                const styles = {
                dropdown: {
                    padding: 8, width: 180,
                    backgroundColor: isDark ? '#1f1f1f' : '#fff',
                    border: `1px solid ${isDark ? '#424242' : '#d9d9d9'}`,
                    borderRadius: 6, color: isDark ? '#fff' : '#000'
                },
                button: (primary = false) => ({
                    fontSize: '10px',
                    backgroundColor: primary ? '#1890ff' : isDark ? '#2a2a2a' : '#fff',
                    borderColor: isDark ? '#424242' : '#d9d9d9',
                    color: primary ? '#fff' : isDark ? '#fff' : '#000'
                }),
                item: (selected: boolean, hover = false) => ({
                    padding: '8px 12px', marginBottom: 2,
                    backgroundColor: selected ? (isDark ? '#1890ff20' : '#e6f7ff') : hover ? (isDark ? '#2a2a2a' : '#f5f5f5') : 'transparent',
                    border: `1px solid ${selected ? (isDark ? '#1890ff' : '#91d5ff') : 'transparent'}`,
                    color: isDark ? '#fff' : '#000',
                    borderRadius: 4, fontSize: '12px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '8px',
                    transition: 'all 0.2s', transform: hover ? 'scale(1.02)' : 'scale(1)'
                }),
                checkbox: (selected: boolean) => ({
                    width: 14, height: 14, borderRadius: 2,
                    backgroundColor: selected ? '#1890ff' : isDark ? '#1f1f1f' : '#fff',
                    border: `1px solid ${selected ? '#1890ff' : isDark ? '#424242' : '#d9d9d9'}`,
                    position: 'relative' as const, flexShrink: 0, cursor: 'pointer'
                }),
                };

                return (
                <div className="zoom-dropdown" style={styles.dropdown}>
                    <div className="dropdown-content" style={{overflowX:'hidden', overflowY:'auto', marginBottom:'8px', maxHeight:'180px', scrollbarWidth: isDark ? 'thin' : 'auto', scrollbarColor: isDark ? "#424242 #1f1f1f" : '' }}>
                    {uniqueStatusOptions.map(({ value, label }) => {
                        const selected = selectedStatusFilter.includes(value);
                        return (
                        <div
                            key={value}
                            className="zoom-dropdown-item"
                            style={styles.item(selected)}
                            onMouseEnter={(e) => Object.assign(e.currentTarget.style, styles.item(selected, true))}
                            onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.item(selected, false))}
                            onClick={() =>
                            setSelectedStatusFilter(selected
                                ? selectedStatusFilter.filter(s => s !== value)
                                : [...selectedStatusFilter, value])
                            }
                        >
                            <div style={styles.checkbox(selected)}>
                            {selected && (
                                <div style={{
                                position: 'absolute', top: 1, left: 3,
                                width: 6, height: 3,
                                border: '2px solid white',
                                borderTop: 'none', borderRight: 'none',
                                transform: 'rotate(-45deg)'
                                }} />
                            )}
                            </div>
                            <span>{label}</span>
                        </div>
                        );
                    })}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <Button size="sm" style={styles.button()} onClick={() => {
                        setSelectedStatusFilter([]);
                        clearFilters?.(); confirm();
                    }}>Reset</Button>
                    <Button size="sm" style={styles.button(true)} onClick={() => {
                        confirm(); close();
                    }}>Apply</Button>
                    </div>
                </div>
                );
            },
            filteredValue: selectedStatusFilter.length ? selectedStatusFilter : null,
            onFilter: (value, record: MilestoneRecord) =>
                typeof value === 'string' && selectedStatusFilter.includes(record.status)
            },
        {
        title: 'Comments',
        dataIndex: 'comments',
        key: 'comments',
        align: 'center' as const,
        width: 200,
        ellipsis: true,
        render: (comments: string) =>
            comments ? (
            <Tooltip
                placement="bottom"
                title={<div dangerouslySetInnerHTML={{ __html: comments.replace(/\n/g, '<br />') }} />}
            >
                <div style={{ whiteSpace: 'pre-line', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical',}}>
                {comments}
                </div>
            </Tooltip>
            ) : (
            '-'
            ),
        },
        {
            title: 'Action',
            key: 'action',
            align: 'center' as const,
            width: 120,
            render: (record: MilestoneRecord) => (
                <Space size="small">
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => handleEdit(record)}
                        title={record.status === 'Completed' ? 'Edit Completed Milestone' : 'Edit Milestone'}
                        className={`bg-transparent hover:bg-transparent text-blue-600 p-2 ${record?.status === 'Completed'?'invisible':'visible'}`}
                    >
                        <Edit size={16} />
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => handleDelete(record)}
                        title="Delete"
                        className={`bg-transparent hover:bg-transparent text-red-600 p-2 ${record?.status === 'Completed'?'invisible':'visible'}`}
                    >
                        <Trash2 size={16} />
                    </Button>
                </Space>
            ),
        }
    ];

    return (
        <div style={{ padding: '24px', minHeight: '100vh' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                        Milestone Tracker
                    </h1>
                    <Button
                        className="bg-black text-white hover:bg-black border-none flex items-center gap-2 align-middle"
                        onClick={handleAddNew}
                        size="lg"
                    >
                        <Plus size={16} />
                        Add
                    </Button>
                </div>

                <Table className=''
                    columns={columns}
                    dataSource={milestones}
                    rowKey="_id"
                    loading={loading}
                    pagination={{
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                        defaultPageSize: 10,
                        pageSizeOptions: ['10', '20', '50', '100'],
                    }}
                    scroll={{ x: 1000 }}
                    style={{ backgroundColor: 'white', borderRadius: '8px' }}
                />
            </div>

            <MilestoneDialog
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                milestone={editingMilestone}
                onSave={handleSaveMilestone}
                updateMileStone={updateMileStone}
                projectCode={selectedProjectCode}
                projectName={selectedProjectName}
                setMilestones={setMilestones}
            />
        </div>
    );
};

export default MilestoneList;