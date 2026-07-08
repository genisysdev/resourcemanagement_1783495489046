import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PersonalSkill, PersonalSkillFormData } from "@/models/personal_skill";
import { Plus } from "lucide-react";
import { getSkills } from "@/lib/api/skills";
import { getPersonalSkill } from "@/lib/api/personalSkills";
import { SKILL_PROEFFICIENCY } from "@/lib/enum/skillEnum";
import { getSkillProficiency } from "@/lib/utils/skillUtils";
interface PersonalSkillDialogProps {
  prskill?: PersonalSkill;
  onSave: (data: PersonalSkillFormData) => Promise<void>;
  trigger?: React.ReactNode;
}

interface skillDropdownItem {
  skillId: string;
  skillName: string;
}

export function PersonalSkillDialog({
  prskill,
  onSave,
  trigger,
}: PersonalSkillDialogProps) {
  const [open, setOpen] = useState(false);
  const [formValidate, setFormValidate] = useState(false);
  const [dropdownItems, setDropdownItems] = useState<skillDropdownItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState<PersonalSkillFormData>({
    personnelSkillId: prskill?.personnelSkillId || "",
    skillId: prskill?.skillId || "",
    skillExp: prskill?.skillExp || 0,
    skillLevel: prskill?.skillLevel || SKILL_PROEFFICIENCY.Beginner,
  });

  const validateForm = () => {
    const requiredFields: (keyof PersonalSkillFormData)[] = [
      "skillId",
      "skillExp",
      "skillLevel",
    ];

    return requiredFields.every((field) => {
      const value = formData[field];
      return (
        value !== undefined && value !== null && value.toString().trim() !== ""
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidate(true);
    if (formData.skillExp < 1 || formData.skillExp > 20) {
      return;
    }
    if (validateForm()) {
      await onSave(formData);
      setOpen(false);
    }
  };

  useEffect(() => {
    if(open){
      loadSkills();
    }
  }, [open]);

  const loadSkills = async () => {
    try {
      const data = await getSkills();
      const prskills = await getPersonalSkill();
      const userSkills = prskills.map((value) => value.skillId);
      const filteredItems = data.filter(
        (item) => !userSkills.includes(item.skillId)
      );
      setDropdownItems(prskill ? data : filteredItems);
    } catch (error) {
      console.error("Failed to load skills:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            onClick={() => {
              setFormValidate(false);
              if (!prskill) {
                setFormData({
                  personnelSkillId: "",
                  skillId: "",
                  skillExp: 0,
                  skillLevel: SKILL_PROEFFICIENCY.Beginner,
                });
              }
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Skill
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{prskill ? "Edit Skill" : "Add New Skill"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-1">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="Skills">
                Skills <span className="text-red-500">*</span>{" "}
              </Label>
              <Select
                value={formData.skillId?.toString() || ""}
                onValueChange={(value) =>
                  setFormData({ ...formData, skillId: value })
                }
                disabled={prskill ? true : false}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Skill" />
                </SelectTrigger>
                <SelectContent>
                  <Input
                    type="text"
                    placeholder="Search Skill"
                    className="w-full p-1 border rounded"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                  {Object.entries(dropdownItems)
                    .filter(([_, value]) =>
                      value.skillName
                        .toString()
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase())
                    )
                    .map(([key, value]) => (
                      <SelectItem key={key} value={value.skillId}>
                        {value.skillName}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {formValidate && !formData.skillId && (
                <p className="text-red-500 text-sm">Skill is required.</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="SkillExp">
                Skill Experience <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="SkillExp"
                type="number"
                min="1"
                max="20"
                value={formData.skillExp}
                onChange={(e) =>
                  setFormData({ ...formData, skillExp: e.target.value as any })
                }
              />
              {formValidate && (formData.skillExp < 1 || formData.skillExp > 20) && (
                <p className="text-red-500 text-sm">
                  Skill Experience must be between 1 and 20.
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="SkillLevel">
                Skill Proficiency <span className="text-red-500">*</span>{" "}
              </Label>
              <Select
                value={
                  formData.skillLevel?.toString() ||
                  SKILL_PROEFFICIENCY.Beginner.toString()
                }
                onValueChange={(value) =>
                  setFormData({ ...formData, skillLevel: value as any })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Proficiency" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(SKILL_PROEFFICIENCY)
                    .filter((value) => typeof value === "number")
                    .map((value) => (
                      <SelectItem key={value} value={value.toString()}>
                        {getSkillProficiency(value)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {formValidate && !formData.skillLevel && (
                <p className="text-red-500 text-sm">
                  Skill proficiency is required.
                </p>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
