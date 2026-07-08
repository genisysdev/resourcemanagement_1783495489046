import { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Input, Table, Button, Tooltip, ConfigProvider, theme } from 'antd';
import { Skill, SkillFormData } from '@/models/skill';
import { getSkills, saveSkill, updateSkill, deleteSkill } from '@/lib/api/skills';
import { SkillDialog } from './SkillDialog';
import { Edit, Trash2 } from 'lucide-react';
import { getSkillCategory } from '@/lib/utils/skillUtils';
import { SKILL_CATEGORY } from '@/lib/enum/skillEnum';
import { ThemeProvider, useTheme } from '@/components/theme/theme-provider';
import { LoadingSpinner } from '../common/LoadingSpinner';


export function SkillsList() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchedText, setSearchedText] = useState('');
  const { theme: appTheme } = useTheme();

  const columns = [
    {
      title: 'Name',
      dataIndex: 'skillName',
      key: 'skillName',
      filteredValue: [searchedText],
      onFilter: (value: any, record: any) => {
        return record.skillName.toLowerCase().includes(value.toLowerCase());
      }
    },
    {
      title: 'Description',
      dataIndex: 'skillDesc',
      key: 'skillDesc',
      render: (record: any, index: any) => {
        return (record.length > 50) ? <Tooltip placement="right" title={index.skillDesc}>
          <a style={{
            "textDecoration": "none",
          }}>{index.skillDesc.substring(0, 50) + "..."}</a>
        </Tooltip> : index.skillDesc;
      }

    },
    {
      title: 'Category',
      dataIndex: 'skillCatg',
      key: 'skillCatg',
      render: (text: SKILL_CATEGORY) => getSkillCategory(text),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, skill: Skill) => (
        <>
          <SkillDialog
            skill={skill}
            onSave={(data) => handleUpdate(skill.skillId, skill._id, data)}
            trigger={
              <Button icon={<Edit className="h-4 w-4 " />} />
            }
          />
          <Button type="link" danger icon={<Trash2 className="h-4 w-4" />} onClick={() => handleDelete(skill.skillId)} />
        </>
      ),
    },
  ];

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    try {
      const data = await getSkills();
      setSkills(data);
    } catch (error) {
      console.error('Failed to load skills:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (data: SkillFormData) => {
    try {
      const savedSkill = await saveSkill(data);
      setSkills([...skills, savedSkill]);
      toast.success('Skill saved successfully!', {
        style: { fontSize: '12px' },
      });
    } catch (error) {
      console.error('Failed to save skill:', error);
    }
  };

  const handleUpdate = async (SkillId: string, _id: string, data: SkillFormData) => {
    try {
      const updatedSkill = await updateSkill(SkillId, data);
      setSkills(skills.map(skil => skil._id === _id ? updatedSkill : skil));
      toast.success('Skill updated successfully!', {
        style: { fontSize: '12px' },
      });
    } catch (error) {
      console.error('Failed to update skill:', error);
      toast.error('Failed to update skill.', {
        style: { fontSize: '12px' },
      });
    }
  };

  const handleDelete = async (SkillId: string) => {
    if (window.confirm('Are you sure you want to delete this skill?')) {
      try {
        await deleteSkill(SkillId);
        setSkills(skills.filter(skil => skil.skillId !== SkillId));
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
    return (
      <ThemeProvider>
        <LoadingSpinner />
      </ThemeProvider>
    );
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: appTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
        components: {
          Table: {
            headerBg: 'transparent',
            headerColor: 'inherit',
            rowHoverBg: 'rgba(0, 0, 0, 0.04)',
            headerSplitColor: 'transparent',
            borderColor: 'hsl(var(--border))',
          },
        },
      }}
    >
      <div className="space-y-1">
        <ToastContainer />
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold tracking-tight">Skills</h2>

          <div className="flex items-center">
            <Input.Search
              className='p-4'
              placeholder='Search Skill'
              onSearch={(value) => {
                setSearchedText(value);
              }}
              onChange={(e) => {
                setSearchedText(e.target.value);
              }}
            />
            <SkillDialog onSave={handleSave} />
          </div>
        </div>
        <Table
          loading={loading}
          columns={columns}
          dataSource={skills}
          size="small"
          rowKey="_id"
          scroll={{ y: `calc(100vh - 300px)` }}
        />
      </div>
    </ConfigProvider>
  );
}