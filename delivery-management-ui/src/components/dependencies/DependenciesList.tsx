import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Edit, Trash2 } from 'lucide-react';
import 'react-toastify/dist/ReactToastify.css';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { Button } from '@/components/ui/button';
import { Dependency, DependencyFormData } from '@/models/dependencies';
import { DependencyDialog } from '@/components/dependencies/DependenciesDialog';

import {
  getDependenciesByProject,
  saveDependency,
  updateDependency,
  deleteDependency,
} from '@/lib/api/dependencies';

import { format } from 'date-fns';
import { getDependencyStatus } from '@/lib/utils/dependencyUtils';
import { Tooltip } from 'antd';

interface DepListProps {
  projectName: string;
  projectCode: string;
}

export function DependencyList({ projectName, projectCode }: DepListProps) {
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [isDisable, setIsDisable] = useState(false);

  const loadDependencies = async (value: string) => {
    setDependencies([]);
    try {
      const fetchedDependencies = await getDependenciesByProject(value);
      const sortedFetchedDependencies = fetchedDependencies.sort((a, b) => a.status - b.status);

      setDependencies(Array.isArray(sortedFetchedDependencies) ? sortedFetchedDependencies : [sortedFetchedDependencies]);
    } catch (error) {
      console.error('Error fetching dependencies:', error);
    }
  };

  useEffect(() => {
    loadDependencies(projectCode);
  }, [projectCode]);

  useEffect(() => {
    const featureDisable = localStorage.getItem('featureDisable') === 'true';
    setIsDisable(featureDisable);
  }, []);

  const handleSaveDependency = async (data: DependencyFormData) => {
    try {
      const savedDependency = await saveDependency(data);
      setDependencies((prev) => [...prev, savedDependency]);
      toast.success('Dependency added successfully!', {
        style: { fontSize: '12px' },
      });
    } catch (error) {
      console.error('Error saving dependency:', error);
      toast.error('Failed to add dependency.');
    }
  };

  const handleUpdateDependency = async (dependencyId: string, _id: string, data: DependencyFormData) => {
    try {
      const updatedDependency = await updateDependency(dependencyId, data);
      setDependencies((prev) =>
        prev.map((dep) => (dep._id === _id ? updatedDependency : dep))
      );
      toast.success('Dependency updated successfully!', {
        style: { fontSize: '12px' },
      });
    } catch (error) {
      console.error('Error updating dependency:', error);
      toast.error('Failed to update dependency.', {
        style: { fontSize: '12px' },
      });
    }
  };

  const handleDeleteDependency = async (dependencyId: string) => {
    if (confirm('Are you sure you want to delete this dependency?')) {
      try {
        await deleteDependency(dependencyId);
        setDependencies((prev) => prev.filter((dep) => dep.dependencyId !== dependencyId));
        toast.success('Dependency deleted successfully!', {
          style: { fontSize: '12px' },
        });
      } catch (error) {
        console.error('Error deleting dependency:', error);
        toast.error('Failed to delete dependency.', {
          style: { fontSize: '12px' },
        });
      }
    }
  };

  const bodyStyle = 'text-xs p-4 text-gray-900 dark:text-gray-100';

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <p className="text-xl font-bold tracking-tight">Dependencies</p>
        </div>

        {!isDisable && (
          <DependencyDialog
            onSave={handleSaveDependency}
            prjCode={projectCode}
            prjName={projectName}
          />
        )}
      </div>

      <div className="rounded-lg overflow-x-auto max-w-full">
        <Table className="min-w-full table-fixed bg-white dark:bg-[#1f2937] text-gray-900 dark:text-gray-100">
          <TableHeader className="bg-[#4682c7] dark:bg-[#4682c7] sticky top-0 z-10 shadow-sm">
            <TableRow>
              {[
                'Description',
                'Owner',
                'Status',
                'Created Date',
                'ETA',
                'Closed Date',
              ].map((heading) => (
                <TableHead key={heading} className="text-white p-3 text-sm font-semibold">
                  {heading}
                </TableHead>
              ))}
              {!isDisable && (
                <TableHead className="text-white p-3 text-sm font-semibold">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
        </Table>

        <hr />

        <div className="max-h-[300px] overflow-y-auto">
          <Table className="min-w-full table-fixed bg-white dark:bg-[#1f2937] text-gray-900 dark:text-gray-100">
            <TableBody>
              {projectName && dependencies.length > 0 ? (
                dependencies.map((dep) => (
                  <TableRow key={dep._id}>
                    <TableCell className={bodyStyle}>
                      {dep.dependencyDescription.length > 40 ? (
                        <Tooltip placement="bottom" title={dep.dependencyDescription}>
                          <a
                            style={{ textDecoration: 'none', cursor: 'pointer' }}
                          >
                            {dep.dependencyDescription.substring(0, 75) + '...'}
                          </a>
                        </Tooltip>
                      ) : (
                        dep.dependencyDescription
                      )}
                    </TableCell>
                    <TableCell className={bodyStyle}>{dep.owner}</TableCell>
                    <TableCell className={bodyStyle}>{getDependencyStatus(dep.status)}</TableCell>
                    <TableCell className={bodyStyle}>
                      {format(new Date(dep.createdDate), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className={bodyStyle}>
                      {dep.estimatedTimeOfArrival
                        ? format(new Date(dep.estimatedTimeOfArrival), 'MMM d, yyyy')
                        : 'N/A'}
                    </TableCell>
                    <TableCell className={bodyStyle}>
                      {dep.closedDate
                        ? format(new Date(dep.closedDate), 'MMM d, yyyy')
                        : 'N/A'}
                    </TableCell>
                    {!isDisable && (
                      <TableCell className={bodyStyle}>
                        <DependencyDialog
                          dependency={dep}
                          onSave={(data) =>
                            handleUpdateDependency(dep.dependencyId, dep._id, data)
                          }
                          prjCode={projectCode}
                          prjName={projectName}
                          trigger={
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteDependency(dep.dependencyId)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-sm text-gray-600 dark:text-gray-300">
                    {projectName
                      ? 'No dependencies found for this project.'
                      : 'Please select a project to view dependencies.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
