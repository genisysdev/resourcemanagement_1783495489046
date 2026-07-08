import { useState } from "react";
import { Project, ProjectFormData } from "@/models/project";
import { Edit, Trash2 } from "lucide-react";
import { ProjectDialog } from "./ProjectDialog";
import { format } from "date-fns";
import { Input, Table, Button } from "antd";
import { FilterDropdownProps } from "antd/es/table/interface";
import { PROJECT_BILLING, PROJECT_CATEGORY } from "@/lib/enum/projectEnum";
import { getProjectBilling, getProjectCategory } from "@/lib/utils/projectUtils";
import { useTheme } from '@/components/theme/theme-provider';
interface ProjectTableProps {
  projects: Project[];
  loading: boolean;
  searchedText: string;
  showfields: boolean;
  onProjectClick: (prjCode: any) => void;
  onUpdate: (prjCode: string, data: ProjectFormData) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onSelectedRowsChange?: (selectedRows: Project[]) => void;
}

export const ProjectTable = ({
  projects,
  loading,
  searchedText,
  showfields,
  onProjectClick,
  onUpdate,
  onDelete,
}: ProjectTableProps) => {
  const [searchTermProject, setSearchTermProject] = useState("");
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<any[]>([]);

  const [searchTermClient, setSearchTermClient] = useState("");
  const [selectedClientFilter, setSelectedClientFilter] = useState<string[]>([]);

  const [searchTermClientManager, setSearchTermClientManager] = useState("");
  const [selectedClientManagerFilter, setSelectedClientManagerFilter] = useState<string[]>([]);

  const [searchTermProjectManager, setSearchTermProjectManager] = useState("");
  const [selectedProjectManagerFilter, setSelectedProjectManagerFilter] = useState<string[]>([]);

  const [searchTermAccountManager, setSearchTermAccountManager] = useState("");
  const [selectedAccountManagerFilter, setSelectedAccountManagerFilter] = useState<string[]>([]);

  const [selectedBillingFilters, setSelectedBillingFilters] = useState<string[]>([]);
  const [searchTermBilling, setSearchTermBilling] = useState("");

  const [selectedProjectTypeFilter, setSelectedProjectTypeFilter] = useState<any>(null);


  const uniqueProjects = [...projects].sort((a, b) => a.prjName.localeCompare(b.prjName));
  const uniqueClients = [...new Set(projects.map(p => p.custName).filter(Boolean))].sort();
  const uniqueClientManagers = [...new Set(projects.map(p => p.cntctPrsn).filter(Boolean))].sort();
  const uniqueProjectManagers = [...new Set(projects.map(p => p.prjMgr).filter(Boolean))].sort();
  const uniqueAccountManagers = [...new Set(projects.map(p => p.accManager).filter(Boolean))].sort();

  const uniqueBillingOptions = [
    { value: PROJECT_BILLING.NoBilling, label: getProjectBilling(PROJECT_BILLING.NoBilling) },
    { value: PROJECT_BILLING.TimeMaterial, label: getProjectBilling(PROJECT_BILLING.TimeMaterial) },
    { value: PROJECT_BILLING.FixedBid, label: getProjectBilling(PROJECT_BILLING.FixedBid) },
    { value: "not-set", label: "Not Set" }
  ];

  const uniqueProjectTypeOptions = [
    { value: PROJECT_CATEGORY.Client, label: getProjectCategory(PROJECT_CATEGORY.Client) },
    { value: PROJECT_CATEGORY.Internal, label: getProjectCategory(PROJECT_CATEGORY.Internal) }
  ];


  const columns = [
    {
      title: "Project",
      dataIndex: "prjInfo",
      key: "prjInfo",
      width: 250,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        const [tempSelection, setTempSelection] = useState<Project[]>(selectedProjectFilter);
        const [localSearch, setLocalSearch] = useState(searchTermProject);

        const handleToggle = (project: Project) => {
          const isSelected = tempSelection.some(p => p.prjCode === project.prjCode);
          setTempSelection(prev =>
            isSelected ? prev.filter(p => p.prjCode !== project.prjCode) : [...prev, project]
          );
        };
        const handleSelectAll = () => {
          const filtered = projects.filter(
            project =>
              project.prjName.toLowerCase().includes(localSearch.toLowerCase()) ||
              project.prjCode.toLowerCase().includes(localSearch.toLowerCase())
          );
          setTempSelection(filtered);
        };

        const handleDeselectAll = () => setTempSelection([]);
        /** Reset everything */
        const handleReset = () => {
          setTempSelection([]);
          setSelectedProjectFilter([]);
          setSearchTermProject("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedProjectFilter(tempSelection);
          setSearchTermProject("");
          confirm({ closeDropdown: true });
          close();
        };

        const filteredProjects = uniqueProjects.filter(
          project =>
            project.prjName.toLowerCase().includes(localSearch.toLowerCase()) ||
            project.prjCode.toLowerCase().includes(localSearch.toLowerCase())
        );

        const themed = {
          dropdown: {
            padding: 8,
            width: 300,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff"
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary ? "#1890ff" : theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary ? "#ffffff" : theme === "dark" ? "#ffffff" : "#000000"
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px"
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8
          }
        };

        return (
          <div style={themed.dropdown}>
            <Input
              placeholder="Search project by code or name"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} project{tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredProjects.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>
            <div style={themed.scroll}>
              {filteredProjects.map(project => {
                const isSelected = tempSelection.some(p => p.prjCode === project.prjCode);
                return (
                  <div
                    key={project.prjCode}
                    style={themed.item(isSelected)}
                    onClick={() => handleToggle(project)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(project)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>
                      <div>{project.prjName}</div>
                      <div style={{ fontSize: "10px", color: theme === "dark" ? "#aaaaaa" : "#888" }}>
                        {project.prjCode}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button size="small" style={themed.button()} onClick={handleReset}>
                Reset
              </Button>
              <Button size="small" type="primary" style={themed.button(true)} onClick={handleApply}>
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedProjectFilter.length ? selectedProjectFilter.map(p => p.prjCode) : null,
      onFilter: (_val: any, record: any) => selectedProjectFilter.some(p => p.prjCode === record.prjCode),
      render: (_: string, record: Project) => {
        const { theme } = useTheme();

        return (
          <div
            style={{
              cursor: "pointer",
              color: theme === "dark" ? "#4da6ff" : "#007bff",
              textDecoration: "none"
            }}
            onMouseEnter={e => (e.currentTarget.style.textDecoration = "underline")}
            onMouseLeave={e => (e.currentTarget.style.textDecoration = "none")}
            onClick={() => onProjectClick(record?.prjCode)}
          >
            <div style={{ color: theme === "dark" ? "#4da6ff" : "#1890ff" }}>{record.prjName}</div>
            <div style={{ fontSize: "12px", color: theme === "dark" ? "#4da6ff" : "#1890ff" }}>
              {record.prjCode}
            </div>
          </div>
        );
      }
    },
    {
      title: "Client",
      dataIndex: "custName",
      key: "custName",
      width: 150,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        const [tempSelection, setTempSelection] = useState<string[]>(selectedClientFilter);
        const [localSearch, setLocalSearch] = useState(searchTermClient);

        const handleToggle = (client: string) => {
          setTempSelection(prev =>
            prev.includes(client) ? prev.filter(c => c !== client) : [...prev, client]
          );
        };
        const handleSelectAll = () => {
          const filtered = uniqueClients.filter(c =>
            c.toLowerCase().includes(localSearch.toLowerCase())
          );
          setTempSelection(filtered);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedClientFilter([]);
          setSearchTermClient("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedClientFilter(tempSelection);
          setSearchTermClient("");
          confirm({ closeDropdown: true });
          close();
        };

        const filteredClients = uniqueClients.filter(c =>
          c.toLowerCase().includes(localSearch.toLowerCase())
        );

        const themed = {
          dropdown: {
            padding: 8,
            width: 220,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff"
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary ? "#1890ff" : theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary ? "#ffffff" : theme === "dark" ? "#ffffff" : "#000000"
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px"
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8
          }
        };

        return (
          <div style={themed.dropdown}>
            <Input
              placeholder="Search client"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
              style={themed.input}
              allowClear
            />
            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} client{tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredClients.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>

            <div style={themed.scroll}>
              {filteredClients.map(client => {
                const isSelected = tempSelection.includes(client);
                return (
                  <div
                    key={client}
                    style={themed.item(isSelected)}
                    onClick={() => handleToggle(client)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(client)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{client}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button size="small" style={themed.button()} onClick={handleReset}>
                Reset
              </Button>
              <Button size="small" type="primary" style={themed.button(true)} onClick={handleApply}>
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedClientFilter.length ? selectedClientFilter : null,
      onFilter: (_val: any, record: any) => selectedClientFilter.includes(record.custName)
    },
    {
      title: "Client Manager",
      dataIndex: "cntctPrsn",
      key: "cntctPrsn",
      width: 150,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        const [tempSelection, setTempSelection] = useState<string[]>(selectedClientManagerFilter);
        const [localSearch, setLocalSearch] = useState(searchTermClientManager);

        const handleToggle = (manager: string) => {
          setTempSelection(prev =>
            prev.includes(manager) ? prev.filter(m => m !== manager) : [...prev, manager]
          );
        };

        const handleSelectAll = () => {
          const filtered = uniqueClientManagers.filter(m =>
            m.toLowerCase().includes(localSearch.toLowerCase())
          );
          setTempSelection(filtered);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedClientManagerFilter([]);
          setSearchTermClientManager("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedClientManagerFilter(tempSelection);
          setSearchTermClientManager("");
          confirm({ closeDropdown: true });
          close();
        };

        const filteredManagers = uniqueClientManagers.filter(m =>
          m.toLowerCase().includes(localSearch.toLowerCase())
        );

        const themed = {
          dropdown: {
            padding: 8,
            width: 220,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff"
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary ? "#1890ff" : theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary ? "#ffffff" : theme === "dark" ? "#ffffff" : "#000000"
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px"
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8
          }
        };

        return (
          <div style={themed.dropdown}>
            <Input
              placeholder="Search client manager"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
              style={themed.input}
              allowClear
            />
            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} manager{tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}
            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredManagers.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>
            <div style={themed.scroll}>
              {filteredManagers.map(manager => {
                const isSelected = tempSelection.includes(manager);
                return (
                  <div
                    key={manager}
                    style={themed.item(isSelected)}
                    onClick={() => handleToggle(manager)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(manager)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{manager}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button size="small" style={themed.button()} onClick={handleReset}>
                Reset
              </Button>
              <Button size="small" type="primary" style={themed.button(true)} onClick={handleApply}>
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedClientManagerFilter.length ? selectedClientManagerFilter : null,
      onFilter: (_val: any, record: any) => selectedClientManagerFilter.includes(record.cntctPrsn)
    },
    {
      title: "Project Manager",
      dataIndex: "prjMgr",
      key: "prjMgr",
      width: 150,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        const [tempSelection, setTempSelection] = useState<string[]>(selectedProjectManagerFilter);
        const [localSearch, setLocalSearch] = useState(searchTermProjectManager);

        const handleToggle = (manager: string) => {
          setTempSelection(prev =>
            prev.includes(manager) ? prev.filter(m => m !== manager) : [...prev, manager]
          );
        };

        const handleSelectAll = () => {
          const filtered = uniqueProjectManagers.filter(m =>
            m.toLowerCase().includes(localSearch.toLowerCase())
          );
          setTempSelection(filtered);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedProjectManagerFilter([]);
          setSearchTermProjectManager("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedProjectManagerFilter(tempSelection);
          setSearchTermProjectManager("");
          confirm({ closeDropdown: true });
          close();
        };

        const filteredManagers = uniqueProjectManagers.filter(m =>
          m.toLowerCase().includes(localSearch.toLowerCase())
        );
        const themed = {
          dropdown: {
            padding: 8,
            width: 220,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff"
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary ? "#1890ff" : theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary ? "#ffffff" : theme === "dark" ? "#ffffff" : "#000000"
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px"
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8
          }
        };

        return (
          <div style={themed.dropdown}>
            <Input
              placeholder="Search project manager"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
              style={themed.input}
              allowClear
            />
            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} manager{tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredManagers.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>

            <div style={themed.scroll}>
              {filteredManagers.map(manager => {
                const isSelected = tempSelection.includes(manager);
                return (
                  <div
                    key={manager}
                    style={themed.item(isSelected)}
                    onClick={() => handleToggle(manager)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(manager)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{manager}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button size="small" style={themed.button()} onClick={handleReset}>
                Reset
              </Button>
              <Button size="small" type="primary" style={themed.button(true)} onClick={handleApply}>
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedProjectManagerFilter.length ? selectedProjectManagerFilter : null,
      onFilter: (_val: any, record: any) => selectedProjectManagerFilter.includes(record.prjMgr)
    },
    {
      title: "Account Manager",
      dataIndex: "accManager",
      key: "accManager",
      width: 150,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();
        const [tempSelection, setTempSelection] = useState<string[]>(selectedAccountManagerFilter);
        const [localSearch, setLocalSearch] = useState(searchTermAccountManager);

        const handleToggle = (manager: string) => {
          setTempSelection(prev =>
            prev.includes(manager) ? prev.filter(m => m !== manager) : [...prev, manager]
          );
        };

        const handleSelectAll = () => {
          const filtered = uniqueAccountManagers.filter(m =>
            m.toLowerCase().includes(localSearch.toLowerCase())
          );
          setTempSelection(filtered);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedAccountManagerFilter([]);
          setSearchTermAccountManager("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedAccountManagerFilter(tempSelection);
          setSearchTermAccountManager("");
          confirm({ closeDropdown: true });
          close();
        };

        const filteredManagers = uniqueAccountManagers.filter(m =>
          m.toLowerCase().includes(localSearch.toLowerCase())
        );

        const themed = {
          dropdown: {
            padding: 8,
            width: 220,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff"
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary ? "#1890ff" : theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary ? "#ffffff" : theme === "dark" ? "#ffffff" : "#000000"
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px"
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8
          }
        };

        return (
          <div style={themed.dropdown}>
            <Input
              placeholder="Search account manager"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} manager{tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredManagers.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>
            <div style={themed.scroll}>
              {filteredManagers.map(manager => {
                const isSelected = tempSelection.includes(manager);
                return (
                  <div key={manager} style={themed.item(isSelected)} onClick={() => handleToggle(manager)}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(manager)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{manager}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button size="small" style={themed.button()} onClick={handleReset}>
                Reset
              </Button>
              <Button size="small" type="primary" style={themed.button(true)} onClick={handleApply}>
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedAccountManagerFilter.length ? selectedAccountManagerFilter : null,
      onFilter: (_val: any, record: any) => selectedAccountManagerFilter.includes(record.accManager)
    },
    {
      title: "Billing",
      dataIndex: "prjBillModel",
      key: "prjBillModel",
      width: 110,
      render: (text: PROJECT_BILLING) => getProjectBilling(text),
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        const [tempSelection, setTempSelection] = useState<any[]>(selectedBillingFilters);
        const [localSearch, setLocalSearch] = useState(searchTermBilling);
        const handleToggle = (val: any) => {
          setTempSelection(prev =>
            prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
          );
        };
        const handleSelectAll = () => {
          const allFiltered = uniqueBillingOptions
            .filter(o => o.label.toLowerCase().includes(localSearch.toLowerCase()))
            .map(o => o.value); 
          setTempSelection(allFiltered);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedBillingFilters([]);
          setSearchTermBilling("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedBillingFilters(tempSelection); 
          setSearchTermBilling("");
          confirm({ closeDropdown: true });
          close();
        };

        const filteredOptions = uniqueBillingOptions.filter(o =>
          o.label.toLowerCase().includes(localSearch.toLowerCase())
        );

        const themed = {
          dropdown: {
            padding: 8,
            width: 220,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000"
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff"
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary ? "#1890ff" : theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary ? "#ffffff" : theme === "dark" ? "#ffffff" : "#000000"
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px"
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8
          }
        };

        return (
          <div style={themed.dropdown}>
            <Input
              placeholder="Search billing type"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} billing type{tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredOptions.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>
            <div style={themed.scroll}>
              {filteredOptions.map(o => {
                const isSelected = tempSelection.includes(o.value);
                return (
                  <div key={o.value} style={themed.item(isSelected)} onClick={() => handleToggle(o.value)}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(o.value)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{o.label}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button size="small" style={themed.button()} onClick={handleReset}>Reset</Button>
              <Button size="small" type="primary" style={themed.button(true)} onClick={handleApply}>
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedBillingFilters.length ? selectedBillingFilters : null,
      onFilter: (_val: any, record: any) => selectedBillingFilters.includes(record.prjBillModel) // ✅ compare with value
    },
    {
      title: "Project Type",
      dataIndex: "prjType",
      key: "prjType",
      width: 120,
      render: (text: PROJECT_CATEGORY) => getProjectCategory(text),
      filterDropdown: (props: FilterDropdownProps) => {
        const { confirm, close, clearFilters } = props;
        const { theme } = useTheme();

        const getThemedDropdownStyle = () => ({
          padding: 8,
          width: 150,
          backgroundColor: theme === 'dark' ? '#1f1f1f' : '#ffffff',
          border: `1px solid ${theme === 'dark' ? '#424242' : '#d9d9d9'}`,
          borderRadius: 6,
          color: theme === 'dark' ? '#ffffff' : '#000000'
        });

        const getThemedButtonStyle = (variant: 'default' | 'primary' = 'default') => ({
          fontSize: variant === 'primary' ? "10px" : '10px',
          backgroundColor: variant === 'primary'
            ? (theme === 'dark' ? '#1890ff' : '#1890ff')
            : (theme === 'dark' ? '#2a2a2a' : '#ffffff'),
          borderColor: theme === 'dark' ? '#424242' : '#d9d9d9',
          color: variant === 'primary'
            ? '#ffffff'
            : (theme === 'dark' ? '#ffffff' : '#000000')
        });

        const getThemedDropdownItemStyle = (isSelected: boolean) => ({
          padding: '8px 12px',
          cursor: 'pointer',
          borderRadius: 4,
          marginBottom: 2,
          fontSize: "12px",
          backgroundColor: isSelected
            ? (theme === 'dark' ? '#1890ff20' : '#e6f7ff')
            : 'transparent',
          border: isSelected
            ? `1px solid ${theme === 'dark' ? '#1890ff' : '#91d5ff'}`
            : '1px solid transparent',
          color: theme === 'dark' ? '#ffffff' : '#000000',
          transition: 'transform 0.2s ease-in-out',
          transform: 'scale(1)'
        });

        const getThemedDropdownItemHoverStyle = () => ({
          backgroundColor: theme === 'dark' ? '#2a2a2a' : '#f5f5f5',
          transform: 'scale(1.02)'
        });

        const getThemedScrollbarStyle: any = () => ({
          maxHeight: 180,
          overflowY: "auto" as const,
          overflowX: "hidden" as const,
          marginBottom: 8,
          ...(theme === 'dark' && {
            scrollbarWidth: 'thin',
            scrollbarColor: '#424242 #1f1f1f'
          })
        });

        return (
          <div className="zoom-dropdown" style={getThemedDropdownStyle()}>
            <div
              className="dropdown-content"
              style={getThemedScrollbarStyle()}
            >
              {uniqueProjectTypeOptions.map((option) => {
                const isSelected = selectedProjectTypeFilter === option.value;
                return (
                  <div
                    key={option.value}
                    className="zoom-dropdown-item"
                    style={getThemedDropdownItemStyle(isSelected)}
                    onMouseEnter={(e) => {
                      Object.assign(e.currentTarget.style, {
                        ...getThemedDropdownItemStyle(isSelected),
                        ...getThemedDropdownItemHoverStyle()
                      });
                    }}
                    onMouseLeave={(e) => {
                      Object.assign(e.currentTarget.style, {
                        ...getThemedDropdownItemStyle(isSelected)
                      });
                    }}
                    onClick={() => {
                      setSelectedProjectTypeFilter(option.value);
                      confirm();
                      close();
                    }}
                  >
                    {option.label}
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button
                size="small"
                style={getThemedButtonStyle()}
                onClick={() => {
                  setSelectedProjectTypeFilter(null);
                  clearFilters && clearFilters();
                  confirm();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedProjectTypeFilter ? [selectedProjectTypeFilter] : null,
      onFilter: (value: any, record: any) => record.prjType === value,
    },


    {
      title: "Start Date",
      dataIndex: "prjStartDt",
      key: "prjStartDt",
      width: 120,
      render: (text: any) => format(new Date(text), "MMM d, yyyy"),
    },
    {
      title: "End Date",
      dataIndex: "prjCloseDt",
      key: "prjCloseDt",
      width: 120,
      render: (text: any) =>
        text ? format(new Date(text), "MMM d, yyyy") : "NA",
    },
    ...(showfields
      ? [
        {
          title: "Actions",
          key: "actions",
          width: 120,
          render: (_: any, project: Project) => (
            <>
              <ProjectDialog
                project={project}
                onSave={(data) => onUpdate(project.prjId, data)}
                trigger={<Button icon={<Edit className="h-4 w-4 " />} />}
              />
              <Button
                type="link"
                danger
                icon={<Trash2 className="h-4 w-4" />}
                onClick={() => onDelete(project.prjId)}
              />
            </>
          ),
        },
      ]
      : []),
  ];

  const filteredProjects = projects.filter((record) => {
    const value = searchedText.toLowerCase();
    return (
      record.prjCode?.toLowerCase().includes(value) ||
      record.prjName?.toLowerCase().includes(value) ||
      record.custName?.toLowerCase().includes(value) ||
      record.cntctPrsn?.toLowerCase().includes(value) ||
      record.prjMgr?.toLowerCase().includes(value) ||
      record.accManager?.toLowerCase().includes(value) ||
      getProjectBilling(record.prjBillModel)?.toLowerCase().includes(value) ||
      getProjectCategory(record.prjType)?.toLowerCase().includes(value)
    );
  });

  return (
    <Table
      size="small"
      loading={loading}
      columns={columns}
      dataSource={filteredProjects}
      rowKey="_id"
      scroll={{ x: 'calc(100vw - 100p)', y: 'calc(100vh - 300px)' }}
    />
  );
};