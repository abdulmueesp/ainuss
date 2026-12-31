import { Button, Col, Form, Input, Modal, Row, Table, Tag, Tooltip, Upload, Image, message, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import TablePagination from "../../components/TablePagination";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { IoIosSearch } from "react-icons/io";
// import { GET, POST, PATCH, DELETE } from "../../components/api";
import {
  getHighlightBadges,
  getHighlightBadgeUsageCounts,
  createHighlightBadge,
  updateHighlightBadge,
  deleteHighlightBadge,
} from "../../utils/supabaseDb";
import { uploadImageToCloudinary } from "../../utils/cloudinaryUpload";
import type { HighlightBadge } from "../../types/database";
import { PlusOutlined } from "@ant-design/icons";

const DEFAULT_BADGE_PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='10'>No Img</text></svg>";

const Badges = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [allBadges, setAllBadges] = useState<HighlightBadge[]>([]);
  const [usageCounts, setUsageCounts] = useState<Record<string, number>>({});
  const [tableLoading, setTableLoading] = useState(false);
  const [editingBadge, setEditingBadge] = useState<HighlightBadge | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  // const SUBCATEGORY_ENDPOINT = import.meta.env.VITE_SUBCATEGORY_ENDPOINT;
  // const CATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_ENDPOINT;

  const fetchBadges = async () => {
    setTableLoading(true);
    try {
      // const res = await GET(SUBCATEGORY_ENDPOINT, { page, pageSize, search });
      const [data, counts] = await Promise.all([
        getHighlightBadges(),
        getHighlightBadgeUsageCounts().catch(() => ({})),
      ]);
      setAllBadges(data);
      setUsageCounts(counts);
    } catch (error: any) {
      console.error("Failed to fetch highlight badges", error);
      message.error(error?.message || "Failed to fetch highlight badges");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchBadges();
  }, []);

  const filteredBadges = allBadges.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );
  const safePage = Math.max(
    1,
    Math.min(page, Math.ceil(filteredBadges.length / pageSize) || 1)
  );
  const paginatedBadges = filteredBadges.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const showModal = () => {
    setEditingBadge(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: HighlightBadge) => {
    setEditingBadge(record);
    form.setFieldsValue({
      name: record.name,
      image: record.image_url
        ? [
          {
            uid: "-1",
            name: "badge-image",
            status: "done",
            url: record.image_url,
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
      await deleteHighlightBadge(id);
      message.success("Highlight badge deleted successfully");
      await fetchBadges();
    } catch (error: any) {
      console.error("Failed to delete highlight badge", error);
      message.error({
        content: error?.message || "Failed to delete highlight badge",
        duration: 5,
      });
    } finally {
      setTableLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
    setEditingBadge(null);
  };

  const handleBeforeUpload = (file: File) => {
    if (file.size / 1024 / 1024 > 2) {
      message.error(`${file.name} must be smaller than 2MB!`);
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const selectedFile = values.image?.[0]?.originFileObj as File | undefined;

      if (editingBadge) {
        let imageUrl = editingBadge.image_url;
        if (selectedFile) {
          imageUrl = await uploadImageToCloudinary(selectedFile);
        }

        // await PATCH(`${SUBCATEGORY_ENDPOINT}/${editingBadge.id}`, {
        //   name: values.name,
        //   image_url: imageUrl,
        // });
        await updateHighlightBadge(editingBadge.id, {
          name: values.name,
          image_url: imageUrl,
        });
        message.success("Highlight badge updated successfully!");
      } else {
        if (!selectedFile) {
          message.error("Please upload badge image");
          return;
        }

        const imageUrl = await uploadImageToCloudinary(selectedFile);

        // await POST(`${SUBCATEGORY_ENDPOINT}`, {
        //   name: values.name,
        //   image_url: imageUrl,
        // });
        await createHighlightBadge({
          name: values.name,
          image_url: imageUrl,
        });
        message.success("Highlight badge created successfully!");
      }

      form.resetFields();
      setIsModalOpen(false);
      setEditingBadge(null);
      await fetchBadges();
    } catch (err: any) {
      console.error(err);
      if (err?.errorFields) return;
      message.error(
        err?.message || `Failed to ${editingBadge ? "update" : "create"} highlight badge`
      );
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: <span className="font-semi">Image</span>,
      dataIndex: "image_url",
      key: "image_url",
      width: 120,
      render: (imageUrl: string) => (
        <Image
          width={48}
          height={48}
          src={imageUrl || DEFAULT_BADGE_PLACEHOLDER}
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
      title: <span className="font-semi">Linked Products</span>,
      key: "linked_products",
      width: 170,
      render: (_: any, record: HighlightBadge) => {
        const count = usageCounts[record.id] || 0;
        return (
          <Tag color={count > 0 ? "blue" : "default"} className="m-0">
            {count} {count === 1 ? "product" : "products"}
          </Tag>
        );
      },
    },
    {
      title: <span className="font-semi">Actions</span>,
      key: "actions",
      width: 200,
      render: (_: any, record: HighlightBadge) => {
        const count = usageCounts[record.id] || 0;
        const isUsed = count > 0;
        return (
          <div className="flex gap-5">
            <Button
              type="link"
              icon={<MdEdit size={18} color="black" />}
              size="small"
              onClick={() => handleEdit(record)}
            />
            {isUsed ? (
              <Tooltip title={`In use by ${count} product(s)`}>
                <Button
                  type="link"
                  disabled
                  icon={<MdDeleteOutline size={18} className="text-gray-300" />}
                  size="small"
                />
              </Tooltip>
            ) : (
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
            )}
          </div>
        );
      },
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
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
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
        dataSource={paginatedBadges}
        loading={tableLoading}
        pagination={false}
        rowKey="id"
      />
      <TablePagination
        page={safePage}
        pageSize={pageSize}
        totalCount={filteredBadges.length}
        label="badges"
        pageSizeOptions={[50, 100]}
        onChange={(newPage, newPageSize) => {
          setPage(newPage);
          setPageSize(newPageSize);
        }}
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
                  beforeUpload={handleBeforeUpload}
                  showUploadList={{ showPreviewIcon: true }}
                  accept="image/*"
                >
                  <div className="flex flex-col items-center justify-center">
                    <PlusOutlined />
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
