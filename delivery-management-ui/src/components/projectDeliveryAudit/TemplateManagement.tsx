import React, { useEffect, useState } from "react";
import {
    Input,
    Dropdown,
    message,
    Button,
    Card,
    Row,
    Col,
    theme,
    ConfigProvider,
    Typography,
    Modal
} from "antd";
import {
    DownOutlined,
    PlusOutlined,
    DeleteOutlined,
} from "@ant-design/icons";
import { useTheme } from "../theme/theme-provider";
import { deleteTemplateById, getDeliveryTemplates, getDeliveryTemplatesById, saveDeliveryTemplates, updateDeliveryTemplateById } from "@/lib/api/delivery-management/delivery-template";
import { DeliveryTemplates, ProjectManagementChecklist } from "@/models/delivery-management/delivery";

interface SectionRow {
    checklist: string;
    metric: string;
}

interface SectionData {
    sectionName: string;
    rows: SectionRow[];
}

const { Text } = Typography;

type TemplateManagementProps = {
    selectedTemplate?: string;
};

const TemplateManagement: React.FC<TemplateManagementProps> = ({ selectedTemplate }) => {
    const [sections, setSections] = useState<SectionData[]>([
        { sectionName: "", rows: [{ checklist: "", metric: "" }] },
    ]);
    const [deliveryTemplateData, setDeliveryTemplateData] = useState<DeliveryTemplates[]>([])
    const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
    const [originalName, setOriginalName] = useState<string | null>(null);

    const { theme: appTheme } = useTheme();

    const [templateName, setTemplateName] = useState('');
    const { confirm } = Modal;

    const showDeleteConfirm = () => {
        confirm({
            title: "Are you sure you want to delete this template?",
            okText: "Yes",
            okType: "danger",
            cancelText: "No",
            onOk() {
                handleDeleteTemplate()
                // message.success("Item deleted successfully!");
            },
            onCancel() {
                message.info("Deletion canceled.");
            },
        });
    };

    const handleMenuClick = (e: any) => {
        const selectedTemplate = deliveryTemplateData.find(t => t.id === e.key);
        if (selectedTemplate) {
            setTemplateName(selectedTemplate.name.trim());
            // setOriginalName(selectedTemplate.name.trim());
            setSelectedTemplateId(selectedTemplate.id);
            fetchTemplateById(selectedTemplate.id);
        }
    };

    const menuProps = {
        items: deliveryTemplateData.map((template) => ({
            label: template.name,
            key: template.id,
        })),
        onClick: handleMenuClick,
    };

    const handleSectionNameChange = (index: number, value: string) => {
        const updated = [...sections];
        updated[index].sectionName = value;
        setSections(updated);
    };

    const handleRowChange = (
        sectionIndex: number,
        rowIndex: number,
        field: "checklist" | "metric",
        value: string
    ) => {
        const updated = [...sections];
        updated[sectionIndex].rows[rowIndex][field] = value;
        setSections(updated);
    };

    const addRow = (sectionIndex: number) => {
        const updated = [...sections];
        updated[sectionIndex].rows.push({ checklist: "", metric: "" });
        setSections(updated);
    };

    const deleteRow = (sectionIndex: number, rowIndex: number) => {
        const updated = [...sections];
        updated[sectionIndex].rows.splice(rowIndex, 1);
        setSections(updated);
    };

    const addSection = () => {
        setSections([...sections, { sectionName: "", rows: [{ checklist: "", metric: "" }] }]);
    };

    const deleteSection = (sectionIndex: number) => {
        const updated = [...sections];
        updated.splice(sectionIndex, 1);
        setSections(updated);
    };


    const handleSave = async () => {
        const trimmedName = templateName.trim();

        const isDuplicate = deliveryTemplateData.some(
            (template) => template.name === trimmedName
        );
        //  const notExist = deliveryTemplateData.some(
        //     (template) => template.name !== trimmedName
        // );

        if (isDuplicate) {
            message.error("Template with the same name already exists.");
            return;
        }


        if (!trimmedName) {
            message.error("Template name cannot be empty.");
            return;
        }

        for (let i = 0; i < sections.length; i++) {
            const section = sections[i];
            if (!section.sectionName.trim()) {
                message.error(`Section ${i + 1} name cannot be empty.`);
                return;
            }

            for (let j = 0; j < section.rows.length; j++) {
                const row = section.rows[j];
                if (!row.checklist.trim() || !row.metric.trim()) {
                    message.error(`Section ${i + 1}, Row ${j + 1} must have both checklist and metric.`);
                    return;
                }
            }
        }

        // Transform the data to ProjectManagementChecklist format
        const data: ProjectManagementChecklist = {
            name: trimmedName,
            sections: {},
        };

        sections.forEach((section, sectionIndex) => {
            const sectionKey = String(sectionIndex + 1); // key as "1", "2", ...
            data.sections[sectionKey] = {
                name: section.sectionName,
                checklist: {},
            };

            section.rows.forEach((row, rowIndex) => {
                const rowKey = String(rowIndex + 1);
                data.sections[sectionKey].checklist[rowKey] = {
                    description: row.checklist,
                    matrix: row.metric,
                };
            });
        });

        try {
            await saveDeliveryTemplates(data);
            message.success("Template saved successfully.");
            loadDeliveryTemplates()
            setTemplateName('');
            setOriginalName('')
            setSelectedTemplateId(null)
            setSections([{ sectionName: '', rows: [{ checklist: '', metric: '' }] }]);
        } catch (error) {
            console.error("Save failed:", error);
            message.error("Failed to save template.");
        }
    };

    const loadDeliveryTemplates = async () => {
        const data = await getDeliveryTemplates()
        setDeliveryTemplateData(data)
    }

    const fetchTemplateById = async (id: string) => {
        try {
            const result = await getDeliveryTemplatesById(id);
            // If result is an array, extract the first template
            const data: ProjectManagementChecklist = Array.isArray(result) ? result[0] : result;
            if (!data) {
                message.error("No template found with the given ID.");
                return;
            }

            setTemplateName(data.name || '');

            const loadedSections = Object.entries(data.sections || {}).map(([_, section]) => ({
                sectionName: section.name,
                rows: Object.entries(section.checklist).map(([_, item]) => ({
                    checklist: item.description,
                    metric: item.matrix,
                })),
            }));

            setSections(
                loadedSections.length
                    ? loadedSections
                    : [{ sectionName: '', rows: [{ checklist: '', metric: '' }] }]
            );
        } catch (error) {
            console.error("Error fetching template by ID:", error);
            message.error("Failed to load selected template.");
        }
    };

    const handleUpdate = async () => {
        const trimmedName = templateName.trim();
        const notExist = deliveryTemplateData.some(
            (template) => template.name !== trimmedName
        );

        if (!selectedTemplateId) {
            message.error("No template selected to update.");
            return;
        }
        if (notExist && selectedTemplateId && originalName) {
            message.error("The template name does not exist. Please save as new.");
            return

        }

        for (let i = 0; i < sections.length; i++) {
            const section = sections[i];
            if (!section.sectionName.trim()) {
                message.error(`Section ${i + 1} name cannot be empty.`);
                return;
            }

            for (let j = 0; j < section.rows.length; j++) {
                const row = section.rows[j];
                if (!row.checklist.trim() || !row.metric.trim()) {
                    message.error(`Section ${i + 1}, Row ${j + 1} must have both checklist and metric.`);
                    return;
                }
            }
        }

        // Build backend-compatible payload
        const formattedSections: any = {};

        sections.forEach((section, sectionIndex) => {
            const sectionKey = String(sectionIndex + 1);
            formattedSections[sectionKey] = {
                name: section.sectionName,
                checklist: {},
            };

            section.rows.forEach((row, rowIndex) => {
                const rowKey = String(rowIndex + 1);
                formattedSections[sectionKey].checklist[rowKey] = {
                    description: row.checklist,
                    matrix: row.metric,
                };
            });
        });

        try {
            await updateDeliveryTemplateById(selectedTemplateId, {
                deliveryTemplateName: trimmedName,
                sections: formattedSections,
            });

            message.success("Template updated successfully.");
            setSelectedTemplateId(null)
            setOriginalName('')
            loadDeliveryTemplates()
            setTemplateName('');
            setSections([{ sectionName: '', rows: [{ checklist: '', metric: '' }] }]);
        } catch (error) {
            console.error(error);
            message.error("Failed to update template.");
        }
    };

    const handleDeleteTemplate = async () => {
        try {
            if (!selectedTemplateId) return;

            const data = await deleteTemplateById({ deliveryTemplateId: selectedTemplateId });
            message.success(data.message);

            // Optionally refresh list or clear state
            setSelectedTemplateId(null);
            loadDeliveryTemplates();
            setTemplateName('');
            setSections([{ sectionName: '', rows: [{ checklist: '', metric: '' }] }])
        } catch (error) {
            message.error((error as Error).message);
        }
    };

    const handleSmartSave = async () => {
        const trimmedName = templateName.trim();

        if (!trimmedName) {
            return message.error("Template name cannot be empty.");
        }

        const isDuplicate = deliveryTemplateData.some(
            (template) => template.name === trimmedName && template.id !== selectedTemplateId
        );

        // If it's a new template (no selected ID), just save it
        if (!selectedTemplateId) {
            return handleSave();
        }

        // If name has changed but same ID, treat as 'save as'
        if (selectedTemplateId && originalName !== trimmedName) {
            if (isDuplicate) {
                return message.error("Template with the same name already exists.");
            }
            return handleUpdate(); // Save as new
        }
        // Otherwise, it's a regular update
        return handleUpdate();
    };

    useEffect(() => {
        loadDeliveryTemplates();
        if (selectedTemplate) {
            fetchTemplateById(selectedTemplate);
        }
    }, [])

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
            <div style={{ pointerEvents: selectedTemplate ? "none" : undefined, userSelect: selectedTemplate ? "none" : undefined, padding: 24 }}>
                {/* Template Selector */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                    {/* Left side group: input, "or" text, dropdown label and dropdown */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Input
                            placeholder="Enter new template name"
                            value={templateName}
                            onChange={(e) => {
                                const value = e.target.value;
                                setTemplateName(value); // Always update input
                                if (selectedTemplateId) {
                                    setOriginalName(value);
                                    // Optional: sync to original if a template is selected
                                }
                            }}
                            style={{ width: 250 }}
                        />

                        {!selectedTemplate && <><Text strong>or</Text>

                            <Text>Select existing template:</Text>

                            <Dropdown
                                menu={menuProps}
                                trigger={['click']}
                                placement="bottomLeft"
                                overlayStyle={{ backgroundColor: 'var(--ant-color-bg-container)' }}
                            >
                                <DownOutlined
                                    style={{
                                        fontSize: 16,
                                        cursor: 'pointer',
                                        backgroundColor: 'var(--ant-color-bg-container)',
                                        padding: '4px 8px',
                                        borderRadius: 4,
                                        border: '1px solid var(--ant-color-border)',
                                        color: 'var(--ant-color-text)',
                                    }}
                                />
                            </Dropdown></>}
                    </div>

                    {templateName && !selectedTemplate ? <div className="pr-6">
                        <Button
                            danger
                            type="text"
                            icon={<DeleteOutlined
                                onClick={showDeleteConfirm} />}
                        />
                    </div> : <></>}
                </div>

                {/* Sections */}
                {sections.map((section, sectionIndex) => (
                    <Card
                        key={sectionIndex}
                        style={{ marginBottom: 16 }}
                        title={
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>

                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <Input
                                        placeholder="Section name"
                                        value={section.sectionName}
                                        onChange={(e) => handleSectionNameChange(sectionIndex, e.target.value)}
                                        style={{ width: 300 }}
                                    />
                                    {!section.sectionName && (
                                        <Text className="text-slate-600">(Please provide a section name)</Text>
                                    )}
                                </div>

                                {(sections.length > 1 && !selectedTemplate) && (
                                    <Button
                                        danger
                                        type="text"
                                        icon={<DeleteOutlined />}
                                        onClick={() => deleteSection(sectionIndex)}
                                    />
                                )}
                            </div>
                        }
                    >
                        {/* Header Row */}
                        <Row gutter={16} style={{ fontWeight: 600, marginBottom: 8 }}>
                            <Col span={11}>Checklist</Col>
                            <Col span={11}>Metrics</Col>
                            <Col span={2}></Col>
                        </Row>

                        {/* Data Rows */}
                        {section.rows.map((row, rowIndex) => (
                            <Row key={rowIndex} gutter={16} style={{ marginBottom: 8 }} align="middle">
                                <Col span={11}>
                                    <Input
                                        placeholder="Checklist item"
                                        value={row.checklist}
                                        onChange={(e) =>
                                            handleRowChange(sectionIndex, rowIndex, "checklist", e.target.value)
                                        }
                                    />
                                </Col>
                                <Col span={11}>
                                    <Input
                                        placeholder="Metric item"
                                        value={row.metric}
                                        onChange={(e) =>
                                            handleRowChange(sectionIndex, rowIndex, "metric", e.target.value)
                                        }
                                    />
                                </Col>
                                {!selectedTemplate && <Col span={2} style={{ display: "flex", gap: 4 }}>
                                    <Button
                                        type="text"
                                        icon={<PlusOutlined />}
                                        onClick={() => addRow(sectionIndex)}
                                    />
                                    {section.rows.length > 1 && (
                                        <Button
                                            type="text"
                                            icon={<DeleteOutlined />}
                                            danger
                                            onClick={() => deleteRow(sectionIndex, rowIndex)}
                                        />
                                    )}
                                </Col>}
                            </Row>
                        ))}
                    </Card>
                ))
                }

                {/* Add Section Button */}
                {!selectedTemplate && <Button
                    variant="dashed"
                    color="pink"
                    icon={<PlusOutlined />}
                    onClick={addSection}
                    style={{ marginBottom: 24 }}
                    block
                >
                    Add section
                </Button>
                }
                {/* Save Button */}
                {!selectedTemplate && <div className="flex float-right gap-4">
                    {selectedTemplateId ? <Button variant="outlined" color="primary"
                        onClick={handleSave}
                    >
                        Save as
                    </Button> : ""}
                    <Button variant="outlined" color="primary"
                        onClick={handleSmartSave}                    >
                        Save
                    </Button>
                </div>}
            </div >
        </ConfigProvider >
    );
};

export default TemplateManagement;
