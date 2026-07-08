import { useState } from "react";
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
import { Skill, SkillFormData } from "@/models/skill";
import { Plus } from "lucide-react";
import { SKILL_CATEGORY } from "@/lib/enum/skillEnum";
import { getSkillCategory } from "@/lib/utils/skillUtils";
interface SkillDialogProps {
  skill?: Skill;
  onSave: (data: SkillFormData) => Promise<void>;
  trigger?: React.ReactNode;
}

export function SkillDialog({ skill, onSave, trigger }: SkillDialogProps) {
  const [open, setOpen] = useState(false);
  const [formValidate, setFormValidate] = useState(false);
  const [formData, setFormData] = useState<SkillFormData>({
    skillName: skill?.skillName || "",
    skillDesc: skill?.skillDesc || "",
    skillCatg: skill?.skillCatg || SKILL_CATEGORY.AutomationTesting,
  });

  const validateForm = () => {
    const requiredFields: (keyof SkillFormData)[] = [
      "skillName",
      "skillDesc",
      "skillCatg",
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
    if (validateForm()) {
      await onSave(formData);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            onClick={() => {
              setFormValidate(false);
              if (!skill) {
                setFormData({
                  skillName: "",
                  skillDesc: "",
                  skillCatg: SKILL_CATEGORY.AutomationTesting,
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
          <DialogTitle>{skill ? "Edit Skill" : "Add New Skill"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-1">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="SkillName">
                Skill Name <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="SkillName"
                value={formData.skillName}
                onChange={(e) =>
                  setFormData({ ...formData, skillName: e.target.value })
                }
              />
              {formValidate && !formData.skillName && (
                <p className="text-red-500 text-sm">Skill name is required.</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="SkillDesc">
                Skill Description <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="SkillDesc"
                value={formData.skillDesc}
                onChange={(e) =>
                  setFormData({ ...formData, skillDesc: e.target.value })
                }
              />
              {formValidate && !formData.skillDesc && (
                <p className="text-red-500 text-sm">
                  Skill description is required.
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="SkillCatg">
                Category <span className="text-red-500">*</span>{" "}
              </Label>
              <Select
                value={
                  formData.skillCatg?.toString() ||
                  SKILL_CATEGORY.AutomationTesting.toString()
                }
                onValueChange={(value) =>
                  setFormData({ ...formData, skillCatg: value as any })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(SKILL_CATEGORY)
                    .filter((value) => typeof value === "number")
                    .map((value) => (
                      <SelectItem key={value} value={value.toString()}>
                        {getSkillCategory(value)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {formValidate && !formData.skillCatg && (
                <p className="text-red-500 text-sm">Category is required.</p>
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
