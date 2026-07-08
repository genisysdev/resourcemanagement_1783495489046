import React, { useEffect, useState } from "react";
import {
  Card,
  Select,
  Table,
  Checkbox,
  Button,
  Typography,
  Row,
  Col,
  Space,
  ConfigProvider,
  theme,
  Collapse,
  message,
} from "antd";
import { useTheme } from "../theme/theme-provider";
import { getDeliveryManagement } from "@/lib/api/delivery-management/delivery-assignment";
import { DeliveryProjectTemplates, DeliveryReviewChecklistUpdate, DeliveryReviewResponse } from "@/models/delivery-management/delivery-review";
import { getDeliveryReview, saveDeliveryReview } from "@/lib/api/delivery-management/delivery-review";
import { ALLOCATION_DATE_FORMAT } from "@/lib/constants";
import { format } from "date-fns";
import { toast, ToastContainer } from "react-toastify";

const { Option } = Select;
const { Title } = Typography;

type ChecklistItem = {
  id: string;
  label: string;
  metric: string;
  checked: boolean;
};

type Section = {
  id: string;
  title: string;
  items: ChecklistItem[];
  rag: number;
};

const DeliveryManagement: React.FC = () => {
  const [project, setProject] = useState<string>('');
  const [deliveryManagementData, setDeliveryManagementData] = useState<DeliveryProjectTemplates[]>([]);
  // const [deliveryReviewData, setDeliveryReviewData] = useState<DeliveryReviewResponse | null>(null);
  const [reviewSections, setReviewSections] = useState<Section[]>([]);
  const [readOnly, setReadOnly] = useState<boolean>(false);

  const { theme: appTheme } = useTheme();

  const getBackgroundColor = (rag: number): string => {
    const isDark = appTheme === "dark";

    switch (rag) {
      case 1: return isDark ? "#841f1f" : "#E93B3B";   // Red
      case 2: return isDark ? "#9b4609" : "#F97316";   // Amber
      case 3: return isDark ? "#065138" : "#0CAF7A";   // Green
      default: return isDark ? "#000000" : "#ffffff";  // Default
    }
  };

  const mapReviewResponseToSections = (review: DeliveryReviewResponse): Section[] => {
    const sections = review?.data?.sections ?? {};

    return Object.entries(sections).map(([sectionId, section]) => ({
      id: sectionId,
      title: section.name,
      rag: section.ragStatus,
      items: Object.entries(section.checklist).map(([itemId, item]) => ({
        id: itemId.toString(),
        label: item.description,
        metric: item.matrix,
        checked: item.isChecked,
      }))
    }));
  };

  const isRagColor = (rag: string): boolean => {
    const lower = rag?.toLowerCase();
    return ["red", "amber", "green"].includes(lower);
  };

  const loadDeliveryTemplates = async () => {
    const data = await getDeliveryManagement()
    setDeliveryManagementData(data)
  }
  const loadDeliveryReview = async (deliveryAssignmentId: string) => {
    const data = await getDeliveryReview(deliveryAssignmentId); // assumed to return DeliveryReviewResponse
    // setDeliveryReviewData(data); // You were storing as array — if only one, adjust state type to object

    const sections = mapReviewResponseToSections(data);
    setReviewSections(sections);

  };
  const handleSaveReview = async () => {
    if (!project) {
      return toast.warn("Please select the project.");

    };

    const payload: DeliveryReviewChecklistUpdate = {
      deliveryAssignmentId: project,
      sections: {},
    };

    reviewSections.forEach(section => {
      const checklist: Record<string, boolean> = {};
      section.items.forEach(item => {
        checklist[item.id] = item.checked;
      });

      payload.sections[section.id] = {
        ragStatus: section.rag,
        checklist,
      };
    });

    await saveDeliveryReview(payload);
    message.success("Review saved successfully!");
    setReviewSections([])
    loadDeliveryTemplates()
    setProject('')
  };

  useEffect(() => {
    const assignmentId = sessionStorage.getItem("assignmentId");
    const projectName = sessionStorage.getItem("projectName");
    loadDeliveryTemplates();

    if (assignmentId) {
      setProject(projectName ? projectName : '');
      setReadOnly(true);
      loadDeliveryReview(assignmentId);
    } else if (project) {
      loadDeliveryReview(project);
    }
  }, [project]);


  return (
    <>
      <ToastContainer />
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
        <Card
          title={
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={4} style={{ margin: 0 }}>
                  Delivery Management
                </Title>
              </Col>
              <Col>
                <Space>
                  <span>Please select a project:</span>
                  <Select
                    placeholder="Select project"
                    value={project}
                    onChange={setProject}
                    style={{ width: 200 }}
                    popupMatchSelectWidth={false} // allows dropdown to auto-fit content
                    optionLabelProp="label"
                    notFoundContent="No projects found"
                    disabled={readOnly}

                  >
                    {deliveryManagementData.length >= 0 && deliveryManagementData?.map((item: any) => (
                      <Option key={item.assignmentId} value={item.assignmentId} label={item.prjName}>
                        <div>
                          <div>
                            {item.prjName} {/* FULL name shown, not truncated */}
                          </div>
                          <div style={{ fontSize: '12px', color: '#888' }}>
                            Review By   {format(new Date(item.reviewBy), ALLOCATION_DATE_FORMAT)}
                          </div>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </Space>
              </Col>
            </Row>
          }
          style={{ maxWidth: 900, margin: "0 auto" }}
        >
          {reviewSections.map((section, index) => (
            <Collapse
              key={index}
              defaultActiveKey={["0"]}
              style={{
                marginBottom: 8,
                backgroundColor: getBackgroundColor(section.rag),
                borderRadius: 4,
              }}
            >
              <Collapse.Panel
                key="1"
                className={`custom-collapse-header ${isRagColor(section.rag.toString()) ? "rag-colored" : "rag-default"
                  } ${appTheme === "dark" ? "theme-dark" : "theme-light"}`}
                header={<span>{section.title}</span>}
                extra={
                  <Space onClick={(e) => e.stopPropagation()}>
                    <span>RAG colour:</span>
                    <Select
                      disabled={readOnly}
                      placeholder="Select"
                      value={section.rag === 0 ? undefined : section.rag}
                      onChange={(value) => {
                        const updatedSections = [...reviewSections];
                        updatedSections[index].rag = value;
                        setReviewSections(updatedSections);
                      }}
                      style={{ width: 120, height: 24 }}

                    >
                      <Option value={1}>Red</Option>
                      <Option value={2}>Amber</Option>
                      <Option value={3}>Green</Option>
                    </Select>

                  </Space>
                }
              >
                <Table
                  dataSource={section.items.map((item, idx) => ({ ...item, key: idx }))}
                  columns={[
                    {
                      title: "Checklist",
                      dataIndex: "label",
                      key: "label",
                    },
                    {
                      title: "Metrics",
                      dataIndex: "metric",
                      key: "metric",
                    },
                    {
                      title: "",
                      key: "checkbox",
                      dataIndex: "checked",
                      width: 50,
                      align: "center",
                      render: (_: any, record: ChecklistItem, itemIdx: number) => (
                        <Checkbox
                          disabled={readOnly}
                          checked={record.checked}
                          onChange={() => {
                            const updatedSections = [...reviewSections];
                            updatedSections[index].items[itemIdx].checked = !record.checked;
                            setReviewSections(updatedSections);
                          }}
                        />
                      ),
                    },
                  ]}
                  pagination={false}
                  size="middle"
                />
              </Collapse.Panel>
            </Collapse>
          ))}

          {!readOnly && (
            <Row justify="end">
              <Button variant="outlined" color="primary" onClick={handleSaveReview}>
                Submit
              </Button>
            </Row>
          )}
        </Card>
      </ConfigProvider>
    </>
  );
};

export default DeliveryManagement;
