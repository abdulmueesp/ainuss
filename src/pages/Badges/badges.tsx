import { Button, Col, Form, Input, Modal, Row, Table, Upload, Image, message, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { IoIosSearch } from "react-icons/io";
// import { GET, POST, PATCH, DELETE } from "../../components/api";
import {
  getHighlightBadges,
  createHighlightBadge,
  updateHighlightBadge,
  deleteHighlightBadge,
  fileToDataUrl,
} from "../../utils/localStorageDb";
import { PlusOutlined, LoadingOutlined } from "@ant-design/icons";

interface HighlightBadgeData {
  id: string;
  name: string;
  image: string;
}

const DEFAULT_BADGE_PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='10'>No Img</text></svg>";

const Badges = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [form] = Form.useForm();
  const [badgeData, setBadgeData] = useState<HighlightBadgeData[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [editingBadge, setEditingBadge] = useState<HighlightBadgeData | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // const SUBCATEGORY_ENDPOINT = import.meta.env.VITE_SUBCATEGORY_ENDPOINT;
  // const CATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_ENDPOINT;

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    pageSizeOptions: ["5", "10", "20", "50"],
    showSizeChanger: true,
  });

  const fetchBadges = async (page = 1, pageSize = 10, search = "") => {
    setTableLoading(true);
    try {
      // const res = await GET(SUBCATEGORY_ENDPOINT, { page, pageSize, search });
      const res = getHighlightBadges({ page, pageSize, search });
      if (res?.data) {
        setBadgeData(res.data);
        setPagination({
          current: page,
          pageSize: pageSize,
          total: res.total || res.data.length,
          pageSizeOptions: ["5", "10", "20", "50"],
          showSizeChanger: true,
        });
      } else if (Array.isArray(res)) {
        setBadgeData(res);
        setPagination({
          ...pagination,
          total: res.length,
          pageSizeOptions: ["5", "10", "20", "50"],
          showSizeChanger: true,
        });
      }

    } catch (error) {
      console.error("Failed to fetch highlight badges", error);
      message.error("Failed to fetch highlight badges");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchBadges(pagination.current, pagination.pageSize, searchTerm);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchBadges(1, pagination.pageSize, searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const showModal = () => {
    setEditingBadge(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: HighlightBadgeData) => {
    setEditingBadge(record);
    form.setFieldsValue({
      name: record.name,
      image: record.image
        ? [
          {
            uid: "-1",
            name: "badge-image",
            status: "done",
            url: record.image,
            response: record.image,
          },
        ]
        : [],
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      setTableLoading(true);
      // await DELETE(`${SUBCATEGORY_ENDPOINT}/${id}`);
      deleteHighlightBadge(id);
      message.success("Highlight badge deleted successfully");
      fetchBadges(pagination.current, pagination.pageSize, searchTerm);
    } catch (error: any) {
      console.error("Failed to delete highlight badge", error);
      message.error(error.message || "Failed to delete highlight badge");
    } finally {
      setTableLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
    setEditingBadge(null);
  };

  const handleImageUpload = async ({ file, onSuccess, onError }: any) => {
    if (file.size / 1024 / 1024 > 2) {
      message.error(`${file.name} must be smaller than 2MB!`);
      onError("File too large");
      return;
    }

    setUploadLoading(true);
    try {
      // const formData = new FormData();
      // formData.append("file", file);
      // const response = await uploadImage(uploadEndpoint, formData);
      const dataUrl = await fileToDataUrl(file);
      onSuccess(dataUrl);
      message.success(`${file.name} saved locally`);
    } catch (error: any) {
      console.error("Image upload error:", error);
      message.error(`${file.name} upload failed.`);
      onError(error);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const imageValue = values.image?.[0]?.response || values.image?.[0]?.url || "";

      if (editingBadge) {
        // await PATCH(`${SUBCATEGORY_ENDPOINT}/${editingBadge.id}`, {
        //   name: values.name,
        //   image: imageValue,
        // });
        updateHighlightBadge(editingBadge.id, {
          name: values.name,
          image: imageValue,
        });
        message.success("Highlight badge updated successfully!");
      } else {
        // await POST(`${SUBCATEGORY_ENDPOINT}`, {
        //   name: values.name,
        //   image: imageValue,
        // });
        createHighlightBadge({
          name: values.name,
          image: imageValue,
        });
        message.success("Highlight badge created successfully!");
      }

      form.resetFields();
      setIsModalOpen(false);
      setEditingBadge(null);
      fetchBadges(pagination.current, pagination.pageSize, searchTerm);

    } catch (err: any) {
      console.error(err);
      if (err?.errorFields) return;
      message.error(err.message || `Failed to ${editingBadge ? "update" : "create"} highlight badge`);
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (newPagination: any) => {
    fetchBadges(newPagination.current, newPagination.pageSize, searchTerm);
  };

  const columns = [
    {
      title: <span className="font-semi">Image</span>,
      dataIndex: "image",
      key: "image",
      width: 120,
      render: (image: string) => (
        <Image
          width={48}
          height={48}
          src={image || DEFAULT_BADGE_PLACEHOLDER}
          className="rounded-lg object-cover border"
        />
      ),
    },
    {
      title: <span className="font-semi">Badge Name</span>,
      dataIndex: "name",
      key: "name",
      render: (name: string) => (
        <span className="font-local2 font-semibold text-gray-900">{name}</span>
      ),
    },
    {
      title: <span className="font-semi">Actions</span>,
      key: "actions",
      width: 200,
      render: (_: any, record: HighlightBadgeData) => (
        <div className="flex gap-5">
          <Button
            type="link"
            icon={<MdEdit size={18} color="black" />}
            size="small"
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Are you sure to delete this highlight badge?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="link"
              icon={<MdDeleteOutline size={18} color="red" />}
              size="small"
            />
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <>
      <WelcomeBanner />
      <PageHeader title="Highlight Badges" backButton={true}>
        <Input
          placeholder="Search by Highlight Badge"
          prefix={<IoIosSearch className="text-gray-400" />}
          allowClear
          className="border-gray-300 focus:border-gray-300 focus:ring-0 focus:outline-none focus:shadow-none w-64"
          style={{
            backgroundColor: "#f9fafb",
            color: "#374151",
            border: "1px solid #d1d5db",
          }}
          onChange={(e) => setSearchTerm(e.target.value)}
          value={searchTerm}
        />
        <Button
          type="primary"
          style={{ backgroundColor: "#35D18B", borderColor: "#35D18B", color: "white" }}
          className="font-local2"
          onClick={showModal}
        >
          Create
        </Button>
      </PageHeader>

      <Table
        columns={columns}
        dataSource={badgeData}
        loading={tableLoading}
        pagination={{
          ...pagination,
          pageSizeOptions: ["5", "10", "20", "50"],
          showSizeChanger: true,
        }}
        onChange={handleTableChange}
        rowKey="id"
      />

      <Modal
        title={editingBadge ? "Edit Highlight Badge" : "Create New Highlight Badge"}
        open={isModalOpen}
        onCancel={handleCancel}
        onOk={handleSubmit}
        confirmLoading={loading}
        okText="Submit"
        cancelText="Cancel"
        centered
        width={700}
        okButtonProps={{
          style: { backgroundColor: "#35D18B", borderColor: "#35D18B", color: "white" },
        }}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="name"
                label="Name"
                rules={[{ required: true, message: "Please enter highlight badge name" }]}
              >
                <Input placeholder="Enter highlight badge name" size="large" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                name="image"
                label="Image"
                valuePropName="fileList"
                extra="Max size: 2MB. Single image."
                rules={[{ required: true, message: "Please upload badge image" }]}
                getValueFromEvent={(e) => {
                  if (Array.isArray(e)) return e;
                  return e?.fileList;
                }}
              >
                <Upload
                  listType="picture-card"
                  maxCount={1}
                  customRequest={handleImageUpload}
                  showUploadList={{ showPreviewIcon: true }}
                  accept="image/*"
                >
                  <div className="flex flex-col items-center justify-center">
                    {uploadLoading ? <LoadingOutlined /> : <PlusOutlined />}
                    <div className="mt-2 text-xs">Upload Image</div>
                  </div>
                </Upload>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};
export default Badges;
