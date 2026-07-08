import { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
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
import { getPersonalSkill, savePersnalSkill, updatePersonalSkill ,deleteSkill} from '@/lib/api/personalSkills';
import { PersonalSkillDialog } from './PersonalSkillDialog';
import { Edit,Trash2 } from 'lucide-react';
import { PersonalSkill, PersonalSkillFormData } from '@/models/personal_skill';
import { getSkillProficiency } from '@/lib/utils/skillUtils';

export function PersonalSkillsList() {
  const [personalSkills, setPersonalSkills] = useState<PersonalSkill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPersonalSkills();
  }, []);

  const loadPersonalSkills = async () => {
    try {
      const data = await getPersonalSkill();      
      setPersonalSkills(data);
    } catch (error) {
      console.error('Failed to load PersonalSkills:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (data: PersonalSkillFormData) => {
    try {
      const savedPersonalSkill = await savePersnalSkill(data);
      setPersonalSkills([...personalSkills, savedPersonalSkill]);
      toast.success('Skill saved successfully!', {
        style: { fontSize: '12px' }, 
      });
    } catch (error) {
      console.error('Failed to save skill:', error);
    }
  };

  const handleUpdate = async (PersonalSkillId: string, data: PersonalSkillFormData) => {
    try {
      const updatedSkill = await updatePersonalSkill(PersonalSkillId, data);
      setPersonalSkills(personalSkills.map(prskil => prskil.personnelSkillId === PersonalSkillId ? updatedSkill : prskil));
      toast.success('Skill updated successfully!', {
        style: { fontSize: '12px' }, 
      });
    } catch (error) {
      console.error('Failed to update Skill:', error);
      toast.error('Failed to update Skill.', {
        style: { fontSize: '12px' }, 
      });
    }
  };


  const handleDelete = async (PersonalSkillId: string) => {
    if (window.confirm('Are you sure you want to delete this Skill?')) {
      try {
        await deleteSkill(PersonalSkillId);
        setPersonalSkills(personalSkills.filter(skil => skil.personnelSkillId !== PersonalSkillId));
        toast.success('Skill deleted successfully!', {
          style: { fontSize: '12px' }, 
        });
      } catch (error) {
        console.error('Failed to delete skill:', error);
        toast.error('Failed to delete skill.', {
          style: { fontSize: '12px' }, 
        });
      }
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-1">
      <ToastContainer /> 
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">My Skills</h2>
        <PersonalSkillDialog onSave={handleSave} />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Skill Name</TableHead>
            <TableHead>Experience</TableHead>
            <TableHead>Skill Proficiency</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {personalSkills.map((prskill) => (
            <TableRow key={prskill.personnelSkillId}>
              <TableCell>{prskill.skillName}</TableCell>
              <TableCell>{prskill.skillExp}</TableCell>
              <TableCell>
                {getSkillProficiency(Number(prskill.skillLevel))}
              </TableCell>
              <TableCell>
                <PersonalSkillDialog
                  prskill={prskill}
                  onSave={(data) => handleUpdate(prskill.personnelSkillId, data)}
                  trigger={
                    <Button variant="ghost" size="icon">
                      <Edit className="h-4 w-4" />
                    </Button>
                  }
                />
                <Button variant="ghost" size="sm" onClick={() => handleDelete(prskill.personnelSkillId)} >
                  <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}