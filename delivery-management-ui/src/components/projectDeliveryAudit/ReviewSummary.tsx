import React, { useState, useMemo, useEffect } from 'react';
import {
  Table,
  Input,
  Typography,
  Select,
  Pagination,
  Space,
  Row,
  Col,
  ConfigProvider,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import './ReviewSummary.css';
import { getAllAssignments } from '@/lib/api/delivery-management/delivery-assignment';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { useTheme } from '../theme/theme-provider';

const { Title } = Typography;
const { Option } = Select;

interface DeliveryRecord {
  id: string;
  key: string;
  projectId: string;
  projectName: string;
  assignedTo: string;
  reviewDate: string;
  reviewBy: string;
}

const ReviewSummary: React.FC = () => {
  const [filters, setFilters] = useState<{ [key: string]: string }>({});
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [mappedData, setMappedData] = useState<DeliveryRecord[]>([]);
  const { setCurrentRoute } = useAppStore();
  const { theme: appTheme } = useTheme();

  const handleFilterChange = (value: string, key: keyof DeliveryRecord) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const filteredData = useMemo(() => {
    return mappedData.filter((item) =>
      Object.entries(filters).every(([key, value]) =>
        item[key as keyof DeliveryRecord]
          ?.toLowerCase()
          .includes(value.toLowerCase())
      )
    );
  }, [filters, mappedData]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const columns: ColumnsType<DeliveryRecord> = [
    {
      title: (
        <Space direction="vertical" size={0}>
          <span>Project Name</span>
          <Input
            placeholder="Filter"
            size="small"
            onChange={(e) => handleFilterChange(e.target.value, 'projectName')}
          />
        </Space>
      ),
      dataIndex: 'projectName',
      key: 'projectName',
      render: (text, row) => (
        <div className="two-line-ellipsis" title={text}>
          <div className='project-link'
            onClick={(() => {
              setCurrentRoute("delivery-management");
              sessionStorage.setItem("assignmentId", row?.id ?? "")
              sessionStorage.setItem("projectName", row?.projectName ?? "")
            })}
          >
            {text}
          </div>
        </div>
      ),

      width: '60%',
    },
    {
      title: (
        <Space direction="vertical" size={0}>
          <span>Assigned To</span>
          <Input
            placeholder="Filter"
            size="small"
            onChange={(e) => handleFilterChange(e.target.value, 'assignedTo')}
          />
        </Space>
      ),
      dataIndex: 'assignedTo',
      key: 'assignedTo',
      width: '20%',
    },
    {
      title: (
        <Space direction="vertical" size={0}>
          <span>Reviewed by</span>
          <Input
            placeholder="Filter"
            size="small"
            onChange={(e) => handleFilterChange(e.target.value, 'reviewBy')}
          />
        </Space>
      ),
      dataIndex: 'reviewBy',
      key: 'reviewBy',
      width: '20%',
    },
    {
      title: (
        <Space direction="vertical" size={0}>
          <span>Reviewed On</span>
          <Input
            placeholder="Filter"
            size="small"
            onChange={(e) => handleFilterChange(e.target.value, 'reviewDate')}
          />
        </Space>
      ),
      dataIndex: 'reviewDate',
      key: 'reviewDate',
      width: '20%',
    },
  ];

  const fetchAllAssignments = async () => {
    const data = await getAllAssignments();
    // setAllAssignments(data);

    // Map the fetched data into table-friendly format
    const transformed: DeliveryRecord[] = data.map((item, index) => ({
      id: item.id,
      key: item.id || String(index),
      projectId: item.projectId || `project-${index + 1}`,
      projectName: item.projectName || `Project ${index + 1}`, //  project name visible in table
      assignedTo: item.assignedTo || 'N/A',
      reviewDate: item.reviewDate
        ? format(new Date(item.reviewDate), 'MMM dd, yyyy')

        : 'In process',
      reviewBy: item.reviewBy
        ? format(new Date(item.reviewBy), 'MMM dd, yyyy')

        : 'N/A',
    }));

    setMappedData(transformed);
  };

  useEffect(() => {
    fetchAllAssignments();
  }, []);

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
      <div className="delivery-summary-page">
        <Title level={4}>Delivery Summary</Title>

        <div className="scrollable-table-container">
          <Table
            className="black-header-table"
            columns={columns}
            dataSource={paginatedData}
            pagination={false}
            bordered
            rowKey="key"
            scroll={{ x: '100%', y: 300 }}
            tableLayout="fixed"
          />
        </div>

        <Row justify="space-between" align="middle" className="pagination-bar">
          <Col>
            <Space>
              <span>No of records per page</span>
              <Select
                value={pageSize}
                onChange={(value) => {
                  setPageSize(value);
                  setCurrentPage(1);
                }}
                style={{ width: 80 }}
              >
                {[5, 10, 20, 50].map((size) => (
                  <Option key={size} value={size}>
                    {size}
                  </Option>
                ))}
              </Select>
            </Space>
          </Col>
          <Col>
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={filteredData.length}
              onChange={setCurrentPage}
              showSizeChanger={false}
            />
          </Col>
        </Row>
      </div>
    </ConfigProvider>
  );
};

export default ReviewSummary;
