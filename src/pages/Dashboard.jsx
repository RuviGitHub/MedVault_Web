import { useState, useEffect } from "react";
import {
  Layout,
  Card,
  Row,
  Col,
  Input,
  Button,
  Avatar,
  Dropdown,
  Space,
  Tag,
  Progress,
  Typography,
  Badge,
  Tooltip,
  Upload,
  Modal,
  message,
  Empty,
  Spin,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  MoreOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileImageOutlined,
  FolderOutlined,
  DownloadOutlined,
  ShareAltOutlined,
  DeleteOutlined,
  EyeOutlined,
  UserOutlined,
  BellOutlined,
  SettingOutlined,
  LogoutOutlined,
  InboxOutlined,
  CalendarOutlined,
  HeartOutlined,
  MedicineBoxOutlined,
  ExperimentOutlined,
  CameraOutlined,
  FileOutlined,
  UnorderedListOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import { useAuth } from "../contexts/AuthContext";
import { documentsAPI, foldersAPI, analyticsAPI } from "../api/documents";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

const { Title, Text } = Typography;
const { Header, Content } = Layout;
const { Dragger } = Upload;

const Dashboard = () => {
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [recentUploads, setRecentUploads] = useState([]);
  const [folders, setFolders] = useState([]);
  const [stats, setStats] = useState({});
  const [selectedFolder, setSelectedFolder] = useState("All");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Try to load data, but handle failures gracefully
      const promises = [
        documentsAPI.getDocuments().catch(() => ({ data: [] })),
        documentsAPI.getRecentUploads().catch(() => ({ data: [] })),
        foldersAPI.getFolders().catch(() => ({ data: [] })),
        analyticsAPI.getDashboardStats().catch(() => ({ data: {} })),
      ];

      const [documentsData, recentData, foldersData, statsData] =
        await Promise.all(promises);

      setDocuments(documentsData.data || []);
      setRecentUploads(recentData.data || []);
      setFolders(foldersData.data || []);
      setStats(statsData.data || {});
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      // Set empty defaults on error
      setDocuments([]);
      setRecentUploads([]);
      setFolders([]);
      setStats({});
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", "general");

    try {
      setUploading(true);
      await documentsAPI.uploadDocument(formData);
      message.success("Document uploaded successfully!");
      setUploadModalVisible(false);
      loadDashboardData(); // Refresh data
    } catch (error) {
      message.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }

    return false; // Prevent default upload
  };

  const handleDocumentAction = async (action, documentId) => {
    try {
      switch (action) {
        case "download":
          const blob = await documentsAPI.downloadDocument(documentId);
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "document.pdf";
          a.click();
          window.URL.revokeObjectURL(url);
          break;
        case "delete":
          Modal.confirm({
            title: "Delete Document",
            content: "Are you sure you want to delete this document?",
            onOk: async () => {
              await documentsAPI.deleteDocument(documentId);
              message.success("Document deleted successfully!");
              loadDashboardData();
            },
          });
          break;
        case "share":
          message.info("Share functionality coming soon!");
          break;
        default:
          break;
      }
    } catch (error) {
      message.error("Action failed. Please try again.");
    }
  };

  const getFileIcon = (type) => {
    switch (type?.toLowerCase()) {
      case "pdf":
        return <FilePdfOutlined style={{ color: "#ff4d4f" }} />;
      case "jpg":
      case "jpeg":
      case "png":
        return <FileImageOutlined style={{ color: "#52c41a" }} />;
      case "doc":
      case "docx":
        return <FileTextOutlined style={{ color: "#1890ff" }} />;
      default:
        return <FileOutlined style={{ color: "#666" }} />;
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      "lab-report": "#108ee9",
      prescription: "#87d068",
      "medical-report": "#f50",
      "x-ray": "#722ed1",
      "doctor-note": "#13c2c2",
    };
    return colors[category] || "#666";
  };

  const userMenuItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profile Settings",
    },
    {
      key: "notifications",
      icon: <BellOutlined />,
      label: "Notifications",
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Account Settings",
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Sign Out",
      onClick: logout,
    },
  ];

  const folderCategories = [
    {
      key: "All",
      label: "All",
      icon: <UnorderedListOutlined />,
      color: "#667eea",
    },
    {
      key: "medical-report",
      label: "Medical Report",
      icon: <HeartOutlined />,
      color: "#f56565",
    },
    {
      key: "prescription",
      label: "Prescription",
      icon: <MedicineBoxOutlined />,
      color: "#48bb78",
    },
    {
      key: "lab-report",
      label: "Lab Report",
      icon: <ExperimentOutlined />,
      color: "#ed8936",
    },
    {
      key: "x-ray",
      label: "X-ray / Scan",
      icon: <CameraOutlined />,
      color: "#9f7aea",
    },
    {
      key: "doctor-note",
      label: "Doctor's Note",
      icon: <FileTextOutlined />,
      color: "#38b2ac",
    },
  ];

  const predefinedFolders = [
    { id: 1, name: "Bills & Invoices", files: 3, color: "#f56565" },
    { id: 2, name: "Allergy & Chronic Conditions", files: 3, color: "#ed8936" },
    { id: 3, name: "Medical Notes", files: 3, color: "#48bb78" },
    { id: 4, name: "Prescriptions", files: 3, color: "#38b2ac" },
  ];

  const documentActionItems = (doc) => [
    {
      key: "view",
      icon: <EyeOutlined />,
      label: "View",
    },
    {
      key: "download",
      icon: <DownloadOutlined />,
      label: "Download",
      onClick: () => handleDocumentAction("download", doc.id),
    },
    {
      key: "share",
      icon: <ShareAltOutlined />,
      label: "Share",
      onClick: () => handleDocumentAction("share", doc.id),
    },
    {
      type: "divider",
    },
    {
      key: "delete",
      icon: <DeleteOutlined />,
      label: "Delete",
      danger: true,
      onClick: () => handleDocumentAction("delete", doc.id),
    },
  ];

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fa" }}>
      {/* Header */}
      <Header
        style={{
          background: "white",
          padding: "0 24px",
          borderBottom: "1px solid #f0f0f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginRight: 32,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                background: "#667eea",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: 14,
                fontWeight: "bold",
              }}
            >
              ⚡
            </div>
            <span style={{ fontSize: 18, fontWeight: 600, color: "#1a1a1a" }}>
              MedVault
            </span>
          </div>

          <Title level={3} style={{ margin: 0, color: "#1a1a1a" }}>
            Good evening, {user?.name?.split(" ")[0] || "User"}
          </Title>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Input
            placeholder="Search files and folders..."
            prefix={<SearchOutlined style={{ color: "#666" }} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: 300,
              borderRadius: 20,
              backgroundColor: "#f5f7fa",
            }}
            size="large"
          />

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                cursor: "pointer",
                padding: "8px 12px",
                borderRadius: 20,
                background: "#f5f7fa",
              }}
            >
              <Avatar
                size={32}
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face"
                style={{ backgroundColor: "#667eea" }}
              >
                {user?.name?.[0] || "U"}
              </Avatar>
              <div>
                <Text strong style={{ fontSize: 14 }}>
                  Andy Bridges
                </Text>
                <br />
                <Text style={{ fontSize: 12, color: "#666" }}>
                  andybridges333@gmail.com
                </Text>
              </div>
            </div>
          </Dropdown>
        </div>
      </Header>

      <Layout>
        {/* Sidebar */}
        <Layout.Sider
          width={280}
          style={{
            background: "white",
            borderRight: "1px solid #f0f0f0",
            padding: "24px 0",
          }}
        >
          <div style={{ padding: "0 24px", marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 12,
                color: "#666",
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              Medical Records
            </Text>
          </div>

          <div style={{ marginBottom: 32 }}>
            {folderCategories.map((category) => (
              <div
                key={category.key}
                onClick={() => setSelectedFolder(category.key)}
                style={{
                  padding: "12px 24px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  backgroundColor:
                    selectedFolder === category.key ? "#f0f5ff" : "transparent",
                  borderRight:
                    selectedFolder === category.key
                      ? "3px solid #667eea"
                      : "none",
                  color: selectedFolder === category.key ? "#667eea" : "#666",
                  fontWeight: selectedFolder === category.key ? 600 : 400,
                }}
              >
                <span style={{ color: category.color, fontSize: 16 }}>
                  {category.icon}
                </span>
                <span>{category.label}</span>
              </div>
            ))}
          </div>

          <div style={{ padding: "0 24px", marginBottom: 16 }}>
            <Text
              style={{
                fontSize: 12,
                color: "#666",
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              Health Categories
            </Text>
          </div>

          <div style={{ marginBottom: 32 }}>
            {[
              {
                key: "medical-history",
                label: "Medical History",
                icon: "🩺",
                color: "#f56565",
              },
              {
                key: "allergies",
                label: "Allergies",
                icon: "🌾",
                color: "#ed8936",
              },
              { key: "heart", label: "Heart", icon: "❤️", color: "#f56565" },
              {
                key: "medications",
                label: "Medications",
                icon: "💊",
                color: "#48bb78",
              },
              {
                key: "body-measurements",
                label: "Body Measurements",
                icon: "📊",
                color: "#667eea",
              },
            ].map((category) => (
              <div
                key={category.key}
                style={{
                  padding: "12px 24px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  color: "#666",
                }}
              >
                <span style={{ fontSize: 16 }}>{category.icon}</span>
                <span>{category.label}</span>
              </div>
            ))}
          </div>

          {/* Storage */}
          <div style={{ padding: "0 24px" }}>
            <Card
              size="small"
              style={{ borderRadius: 12, background: "#f8fafc" }}
            >
              <div style={{ marginBottom: 12 }}>
                <Text
                  style={{
                    fontSize: 12,
                    color: "#666",
                    textTransform: "uppercase",
                    fontWeight: 600,
                  }}
                >
                  Storage
                </Text>
              </div>
              <Progress
                percent={28}
                strokeColor="#667eea"
                size="small"
                style={{ marginBottom: 8 }}
              />
              <Text style={{ fontSize: 12, color: "#666" }}>
                16.77 MB of 5 GB used
              </Text>
            </Card>
          </div>
        </Layout.Sider>

        {/* Main Content */}
        <Content style={{ padding: 24, background: "#f5f7fa" }}>
          <div style={{ marginBottom: 24 }}>
            <Text style={{ color: "#666" }}>
              Your personal health records dashboard
            </Text>
          </div>

          {/* All Documents Section */}
          <div style={{ marginBottom: 32 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <Title level={4} style={{ margin: 0 }}>
                All Documents
              </Title>
              <Space>
                <Button
                  icon={<UnorderedListOutlined />}
                  type={viewMode === "list" ? "primary" : "text"}
                  onClick={() => setViewMode("list")}
                />
                <Button
                  icon={<AppstoreOutlined />}
                  type={viewMode === "grid" ? "primary" : "text"}
                  onClick={() => setViewMode("grid")}
                />
              </Space>
            </div>

            {/* Recent Uploads */}
            <div style={{ marginBottom: 32 }}>
              <Title level={5} style={{ marginBottom: 16 }}>
                Recent Uploads
              </Title>
              <Row gutter={[16, 16]}>
                {recentUploads.length > 0 ? (
                  recentUploads.map((doc) => (
                    <Col xs={24} sm={12} md={6} key={doc.id}>
                      <Card
                        hoverable
                        size="small"
                        style={{
                          borderRadius: 12,
                          border: "1px solid #f0f0f0",
                          overflow: "hidden",
                        }}
                        bodyStyle={{ padding: 12 }}
                        cover={
                          <div
                            style={{
                              height: 120,
                              background:
                                "linear-gradient(135deg, #f0f2f5 0%, #e6f7ff 100%)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              position: "relative",
                            }}
                          >
                            {getFileIcon(doc.type)}
                            <Dropdown
                              menu={{ items: documentActionItems(doc) }}
                              trigger={["click"]}
                              placement="bottomRight"
                            >
                              <Button
                                type="text"
                                icon={<MoreOutlined />}
                                style={{
                                  position: "absolute",
                                  top: 8,
                                  right: 8,
                                  background: "rgba(255,255,255,0.9)",
                                }}
                              />
                            </Dropdown>
                          </div>
                        }
                      >
                        <div>
                          <Text
                            strong
                            style={{
                              fontSize: 12,
                              display: "block",
                              marginBottom: 4,
                            }}
                          >
                            {doc.name || "DrPerera_Prescription.pdf"}
                          </Text>
                          <Space size={4} style={{ marginBottom: 8 }}>
                            <Tag
                              color={getCategoryColor(doc.category)}
                              style={{ fontSize: 10, margin: 0 }}
                            >
                              {doc.category || "Lab Report"}
                            </Tag>
                          </Space>
                          <Text style={{ fontSize: 10, color: "#666" }}>
                            {dayjs(doc.created_at || new Date()).format(
                              "MMM D, YYYY",
                            )}
                          </Text>
                        </div>
                      </Card>
                    </Col>
                  ))
                ) : (
                  <Col span={24}>
                    <Empty
                      description="No documents uploaded yet"
                      style={{ padding: "40px 0" }}
                    >
                      <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => setUploadModalVisible(true)}
                        style={{
                          background: "#667eea",
                          borderColor: "#667eea",
                        }}
                      >
                        Upload Your First Document
                      </Button>
                    </Empty>
                  </Col>
                )}
              </Row>
            </div>

            {/* Folders Section */}
            <div>
              <Title level={5} style={{ marginBottom: 16 }}>
                Folders
              </Title>
              <Row gutter={[16, 16]}>
                {folders.length > 0
                  ? folders.map((folder) => (
                      <Col xs={24} sm={12} md={6} key={folder.id}>
                        <Card
                          hoverable
                          style={{
                            borderRadius: 12,
                            border: "1px solid #f0f0f0",
                            textAlign: "center",
                          }}
                          bodyStyle={{ padding: 24 }}
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              position: "relative",
                            }}
                          >
                            <div
                              style={{
                                width: 64,
                                height: 48,
                                background: folder.color || "#fbbf24",
                                borderRadius: 8,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: 12,
                                position: "relative",
                              }}
                            >
                              <FolderOutlined
                                style={{ fontSize: 24, color: "#92400e" }}
                              />
                            </div>

                            <Dropdown
                              menu={{
                                items: [
                                  { key: "open", label: "Open Folder" },
                                  { key: "rename", label: "Rename" },
                                  {
                                    key: "delete",
                                    label: "Delete",
                                    danger: true,
                                  },
                                ],
                              }}
                              trigger={["click"]}
                              placement="bottomRight"
                            >
                              <Button
                                type="text"
                                icon={<MoreOutlined />}
                                style={{
                                  position: "absolute",
                                  top: 8,
                                  right: 8,
                                }}
                              />
                            </Dropdown>

                            <Text
                              strong
                              style={{ fontSize: 14, marginBottom: 8 }}
                            >
                              {folder.name}
                            </Text>

                            <Space size={4}>
                              <div
                                style={{
                                  width: 6,
                                  height: 6,
                                  borderRadius: "50%",
                                  background: "#52c41a",
                                }}
                              />
                              <div
                                style={{
                                  width: 6,
                                  height: 6,
                                  borderRadius: "50%",
                                  background: "#faad14",
                                }}
                              />
                              <Text
                                style={{
                                  fontSize: 12,
                                  color: "#666",
                                  marginLeft: 4,
                                }}
                              >
                                {folder.files} Files
                              </Text>
                            </Space>
                          </div>
                        </Card>
                      </Col>
                    ))
                  : predefinedFolders.map((folder) => (
                      <Col xs={24} sm={12} md={6} key={index}>
                        <Card
                          hoverable
                          size="small"
                          style={{
                            borderRadius: 12,
                            border: "1px solid #f0f0f0",
                            overflow: "hidden",
                          }}
                          bodyStyle={{ padding: 12 }}
                          cover={
                            <div
                              style={{
                                height: 120,
                                background:
                                  "linear-gradient(135deg, #f0f2f5 0%, #e6f7ff 100%)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                position: "relative",
                              }}
                            >
                              <FilePdfOutlined
                                style={{ fontSize: 32, color: "#ff4d4f" }}
                              />
                              <Dropdown
                                menu={{
                                  items: documentActionItems({ id: index }),
                                }}
                                trigger={["click"]}
                                placement="bottomRight"
                              >
                                <Button
                                  type="text"
                                  icon={<MoreOutlined />}
                                  style={{
                                    position: "absolute",
                                    top: 8,
                                    right: 8,
                                    background: "rgba(255,255,255,0.9)",
                                  }}
                                />
                              </Dropdown>
                            </div>
                          }
                        >
                          <div>
                            <Text
                              strong
                              style={{
                                fontSize: 12,
                                display: "block",
                                marginBottom: 4,
                              }}
                            >
                              DrPerera_Prescription.pdf
                            </Text>
                            <Space size={4} style={{ marginBottom: 8 }}>
                              <Tag
                                color="#108ee9"
                                style={{ fontSize: 10, margin: 0 }}
                              >
                                Lab Report
                              </Tag>
                            </Space>
                            <Text style={{ fontSize: 10, color: "#666" }}>
                              May 15, 2023
                            </Text>
                          </div>
                        </Card>
                      </Col>
                    ))}
              </Row>
            </div>

            {/* Folders Section */}
            <div>
              <Title level={5} style={{ marginBottom: 16 }}>
                Folders
              </Title>
              <Row gutter={[16, 16]}>
                {predefinedFolders.map((folder) => (
                  <Col xs={24} sm={12} md={6} key={folder.id}>
                    <Card
                      hoverable
                      style={{
                        borderRadius: 12,
                        border: "1px solid #f0f0f0",
                        textAlign: "center",
                      }}
                      bodyStyle={{ padding: 24 }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          position: "relative",
                        }}
                      >
                        <div
                          style={{
                            width: 64,
                            height: 48,
                            background: "#fbbf24",
                            borderRadius: 8,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: 12,
                            position: "relative",
                          }}
                        >
                          <FolderOutlined
                            style={{ fontSize: 24, color: "#92400e" }}
                          />
                        </div>

                        <Dropdown
                          menu={{
                            items: [
                              { key: "open", label: "Open Folder" },
                              { key: "rename", label: "Rename" },
                              { key: "delete", label: "Delete", danger: true },
                            ],
                          }}
                          trigger={["click"]}
                          placement="bottomRight"
                        >
                          <Button
                            type="text"
                            icon={<MoreOutlined />}
                            style={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                            }}
                          />
                        </Dropdown>

                        <Text strong style={{ fontSize: 14, marginBottom: 8 }}>
                          {folder.name}
                        </Text>

                        <Space size={4}>
                          <div
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: "#52c41a",
                            }}
                          />
                          <div
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: "#faad14",
                            }}
                          />
                          <Text
                            style={{
                              fontSize: 12,
                              color: "#666",
                              marginLeft: 4,
                            }}
                          >
                            {folder.files} Files
                          </Text>
                        </Space>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          </div>

          {/* Upload Modal */}
          <Modal
            title="Upload Document"
            open={uploadModalVisible}
            onCancel={() => setUploadModalVisible(false)}
            footer={null}
            width={600}
          >
            <Dragger
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              beforeUpload={handleUpload}
              showUploadList={false}
              style={{ marginBottom: 16 }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined style={{ fontSize: 48, color: "#667eea" }} />
              </p>
              <p className="ant-upload-text">
                Click or drag files to this area to upload
              </p>
              <p className="ant-upload-hint">
                Support for PDF, images, and document files. Maximum file size:
                10MB
              </p>
            </Dragger>
          </Modal>

          {/* Floating Action Button */}
          <Button
            type="primary"
            shape="circle"
            size="large"
            icon={<PlusOutlined />}
            onClick={() => setUploadModalVisible(true)}
            style={{
              position: "fixed",
              bottom: 24,
              right: 24,
              width: 56,
              height: 56,
              background: "#667eea",
              borderColor: "#667eea",
              boxShadow: "0 4px 16px rgba(102, 126, 234, 0.4)",
              zIndex: 1000,
            }}
          />
        </Content>
      </Layout>
    </Layout>
  );
};

export default Dashboard;
