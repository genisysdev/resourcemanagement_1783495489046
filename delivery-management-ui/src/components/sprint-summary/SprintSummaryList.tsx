import { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Button } from '@/components/ui/button';
import { SprintSummary, SprintSummaryFormData } from '@/models/sprint-summary';
import { getSprintsForProject, saveSprint, updateSprint, deleteSprintSummary } from '@/lib/api/sprint-summary';
import { getProjects } from '@/lib/api/projects';
import { SprintSummaryDialog } from '@/components/sprint-summary/SprintSummaryDialog';
import { Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { useTheme } from '../theme/theme-provider';

interface SprintSummaryListProps {
  selectedProjectName: string;
}

export function SprintSummaryList({ selectedProjectName }: SprintSummaryListProps) {
  const [sprintSummaries, setSprintSummaries] = useState<SprintSummary[]>([]); // Default to an empty array
  const [formData, setFormData] = useState({
    projectName: '',
    projectId: '',
    projectCode: '',
  });
  const { theme } = useTheme();
  const handleProjectChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    const fetchProjects = async () => {
      try {
        const projects = await getProjects();
            const Data : any[] = projects.filter((project: { prjName: string }) => project.prjName === value); // Assuming each project has a 'name' field
        let newProjectCode = Data[0].prjCode; // Assuming the project code is in the first project object
        let newProjectId = Data[0].prjId; // Assuming the project code is in the first project object
        loadSprintSummaries(newProjectCode); // Load risk data by project ID

            setFormData((prev) => ({ ...prev, projectCode: newProjectCode})); // setting the Form data with the project code
            setFormData((prev) => ({ ...prev, projectId: newProjectId})); // setting the Form data with the project code

      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    }
    fetchProjects();
  };

  useEffect(() => {
    handleProjectChange("projectName", selectedProjectName)
  }, [selectedProjectName])

  const loadSprintSummaries = async (prjCode: string) => {
    try {
      // setLoading(true);
      const fetchedSprintSummaries = await getSprintsForProject(prjCode);
      if (Array.isArray(fetchedSprintSummaries)) {
        const new_Data  = fetchedSprintSummaries.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        setSprintSummaries(new_Data);
      } else {
        setSprintSummaries([]);
      }
    } catch (error) {
      console.error('Error fetching sprint summaries:', error);
      setSprintSummaries([]);
    } finally {
      // setLoading(false);
    }
  };

  const handleSaveSprintSummary = async (data: SprintSummaryFormData) => {
    try {
      const savedSprintSummary = await saveSprint(data);
      setSprintSummaries((prev) => [savedSprintSummary,...prev]);
      toast.success('Sprint summary added successfully!', {
        style: { fontSize: '12px' },
      });
    } catch (error) {
      console.error('Error saving sprint summary:', error);
      toast.error('Failed to add sprint summary.');
    }
  };

  const handleUpdateSprintSummary = async (sprintSummaryId: string, _id: string, data: SprintSummaryFormData) => {
    try {
      const updatedSprintSummary = await updateSprint(sprintSummaryId, data);
      setSprintSummaries((prev) =>
        prev.map((summary) => (summary._id === _id ? updatedSprintSummary : summary))
      );
      toast.success('Sprint summary updated successfully!', {
        style: { fontSize: '12px' },
      });
    } catch (error) {
      console.error('Error updating sprint summary:', error);
      toast.error('Failed to update sprint summary.', {
        style: { fontSize: '12px' },
      });
    }
  };

  const handleDeleteSprintSummary = async (sprintSummaryId: string) => {
    if (confirm('Are you sure you want to delete this sprint summary?')) {
      try {
        await deleteSprintSummary(sprintSummaryId);
        setSprintSummaries((prev) => prev.filter((summary) => summary.sprintSummaryId !== sprintSummaryId));
        toast.success('Sprint summary deleted successfully!', {
          style: { fontSize: '12px' },
        });
      } catch (error) {
        console.error('Error deleting sprint summary:', error);
        toast.error('Failed to delete sprint summary.', {
          style: { fontSize: '12px' },
        });
      }
    }
  };

  return (
    <div className="space-y-1">
      <ToastContainer />
      <div className="flex justify-end items-center w-full mb-4">
        {/* Right: Dialog */}
        <div className="flex items-center gap-4">
          {formData.projectName && (<SprintSummaryDialog
            onSave={handleSaveSprintSummary}
            prjCode={formData.projectCode}
            prjName={formData.projectName}
          />)}
        </div>
      </div>
     {sprintSummaries.length >0 ? <div 
        style={{
          scrollbarColor: theme === "dark" ? '#424242 #1f1f1f' : ''
        }}
        className="overflow-x-scroll overflow-y-auto w-auto max-h-[350px] rounded-lg dark:border-zinc-700">
        <table className="w-full table-fixed border-collapse bg-white min-w-[1200px] dark:bg-zinc-950 dark:text-white">
          <thead className="sticky top-0 bg-white z-[1] border-b border-gray-200 dark:bg-zinc-950 dark:border-zinc-700">
            <tr>
              {[
                'Release',
                'Sprint',
                'Start Date',
                'End Date',
                'User Stories Planned',
                'User Stories Completed',
                'Story Points Planned',
                'Story Points Completed',
                'Estimated Hours',
                'Spent Hours',
                'Remaining Hours',
                'Open Bugs',
                'Actions'
              ].map((heading, idx) => (
                <th key={idx} className="text-center font-[600] text-sm p-2">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sprintSummaries.map((summary) => {
              const bodyStyle = "text-center text-xs p-2"
              return (
                <tr key={summary._id} className="border-b border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800">
                  <td className={`break-words ${bodyStyle}`}>{summary.release}</td>
                  <td className={`${bodyStyle}`}>{summary.sprint}</td>
                  <td className={`${bodyStyle}`}>{format(new Date(summary.startDate), 'MMM d, yyyy')}</td>
                  <td className={`${bodyStyle}`}>{summary.endDate ? format(new Date(summary.endDate), 'MMM d, yyyy') : 'N/A'}</td>
                  <td className={`${bodyStyle}`}>{summary.userStoriesPlanned}</td>
                  <td className={`${bodyStyle}`}>{summary.userStoriesCompleted}</td>
                  <td className={`${bodyStyle}`}>{summary.storyPointsPlanned}</td>
                  <td className={`${bodyStyle}`}>{summary.storyPointsCompleted}</td>
                  <td className={`${bodyStyle}`}>{summary.estimatedHours}</td>
                  <td className={`${bodyStyle}`}>{summary.spentHours}</td>
                  <td className={`${bodyStyle}`}>{summary.remainingHours}</td>
                  <td className={`${bodyStyle}`}>{summary.openBugs}</td>
                  <td className={`${bodyStyle}`}>
                    <div className="flex gap-2">
                      <SprintSummaryDialog
                        sprintSummary={summary}
                        onSave={(data) => handleUpdateSprintSummary(summary.sprintSummaryId, summary._id, data)}
                        prjCode={formData.projectCode}
                        prjName={formData.projectName}
                        trigger={
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteSprintSummary(summary.sprintSummaryId)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )})}
          </tbody>
        </table>
      </div>
      : sprintSummaries.length ===0 && formData.projectName ?  <div className="text-center w-full ">
          <h1 className="font-bold text-sm italic text-gray-500 p-2">No sprint available</h1>
            </div> :  <div className="text-end w-full ">
          <h1 className="font-bold text-sm italic text-gray-500 p-2">Please select the project</h1>
        </div>}
    </div>
  );
}