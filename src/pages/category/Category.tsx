import { Button, Col, Form, Image, Input, Modal, Row, Table, Tag, Tooltip, Upload, message, Popconfirm } from "antd";
import type { UploadFile } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import TablePagination from "../../components/TablePagination";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { IoIosSearch } from "react-icons/io";
import { PictureOutlined, PlusOutlined } from "@ant-design/icons";
import {
  getCategories,
  getCategoryUsageCounts,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../utils/supabaseDb";
import { uploadImageToCloudinary } from "../../utils/cloudinaryUpload";
import type { Category as CategoryItem } from "../../types/database";

const Category = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [allCategories, setAllCategories] = useState<CategoryItem[]>([]);
  const [usageCounts, setUsageCounts] = useState<Record<string, number>>({});
  const [tableLoading, setTableLoading] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const fetchCategories = async () => {
    setTableLoading(true);
    try {
      const [data, counts] = await Promise.all([
        getCategories(),
        getCategoryUsageCounts().catch(() => ({})),
      ]);
      setAllCategories(data);
      setUsageCounts(counts);
    } catch (error: unknown) {
      console.error("Failed to fetch categories", error);
      const errMsg = error instanceof Error ? error.message : "Failed to fetch categories";
      message.error(errMsg);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = allCategories.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );
  const safePage = Math.max(
    1,
    Math.min(page, Math.ceil(filteredCategories.length / pageSize) || 1)
  );
  const paginatedCategories = filteredCategories.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const showModal = () => {
    setEditingCategory(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: CategoryItem) => {
    setEditingCategory(record);
    form.setFieldsValue({
      category: record.name,
      image: record.image
        ? [
          {
            uid: "-1",
            name: "category-image",
            status: "done",
            url: record.image,
          },
        ]
        : [],
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      setTableLoading(true);
      await deleteCategory(id);
      message.success("Category deleted successfully");
      await fetchCategories();
    } catch (error: unknown) {
      console.error("Failed to delete category", error);
      const errMsg = error instanceof Error ? error.message : "Failed to delete category";
      message.error({ content: errMsg, duration: 5 });
    } finally {
      setTableLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
    setEditingCategory(null);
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

      const imageFileList: UploadFile[] = Array.isArray(values.image) ? values.image : [];
      const firstFile = imageFileList[0];
      const selectedFile = firstFile?.originFileObj as File | undefined;

      let imageUrl: string | null = null;
      if (selectedFile) {
        imageUrl = await uploadImageToCloudinary(selectedFile);
      } else if (typeof firstFile?.url === "string" && firstFile.url) {
        imageUrl = firstFile.url;
      }

      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          name: values.category,
          image: imageUrl,
        });
        message.success("Category updated successfully!");
      } else {
        await createCategory({
          name: values.category,
          image: imageUrl,
        });
        message.success("Category created successfully!");
      }

      form.resetFields();
      setIsModalOpen(false);
      setEditingCategory(null);
      await fetchCategories();
    } catch (err: unknown) {
      console.error(err);
      if (typeof err === "object" && err !== null && "errorFields" in err) return;
      const errMsg =
        err instanceof Error
          ? err.message
          : `Failed to ${editingCategory ? "update" : "create"} category`;
      message.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: <span className="font-semi">Category Name</span>,
      dataIndex: "name",
      key: "name",
      render: (name: string, record: CategoryItem) => (
        <div className="flex items-center gap-3">
          {record.image ? (
            <Image
              width={44}
              height={44}
              src={record.image}
              alt={name}
              className="rounded-lg object-cover border"
            />
          ) : (
            <div className="w-11 h-11 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center text-gray-400 flex-shrink-0">
              <PictureOutlined className="text-lg" />
            </div>
          )}
          <span className="font-local2 font-semibold text-gray-900">{name}</span>
        </div>
      ),
    },
    {
      title: <span className="font-semi">Linked Products</span>,
      key: "linked_products",
      width: 170,
      render: (_: unknown, record: CategoryItem) => {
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
      render: (_: unknown, record: CategoryItem) => {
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
                title="Are you sure to delete this category?"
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
      <PageHeader title="Category" backButton={true}>
        <Input
          placeholder="Search by Category"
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
        dataSource={paginatedCategories}
        loading={tableLoading}
        pagination={false}
        rowKey="id"
      />
      <TablePagination
        page={safePage}
        pageSize={pageSize}
        totalCount={filteredCategories.length}
        label="categories"
        pageSizeOptions={[50, 100]}
        onChange={(newPage, newPageSize) => {
          setPage(newPage);
          setPageSize(newPageSize);
        }}
      />

      <Modal
        title={editingCategory ? "Edit Category" : "Create New Category"}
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
                name="category"
                label="Category Name"
                rules={[{ required: true, message: "Please enter category name" }]}
              >
                <Input placeholder="Enter category name" size="large" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                name="image"
                label="Image (Optional)"
                valuePropName="fileList"
                extra="Max size: 2MB. Single optional image."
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
export default Category;
