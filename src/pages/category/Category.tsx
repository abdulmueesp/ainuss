import { Button, Col, Form, Input, Modal, Row, Table, message, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { IoIosSearch } from "react-icons/io";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../../utils/supabaseDb";
import type { Category as CategoryItem } from "../../types/database";

const Category = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [allCategories, setAllCategories] = useState<CategoryItem[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchCategories = async () => {
    setTableLoading(true);
    try {
      const data = await getCategories();
      setAllCategories(data);
    } catch (error: any) {
      console.error("Failed to fetch categories", error);
      message.error(error?.message || "Failed to fetch categories");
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

  const showModal = () => {
    setEditingCategory(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: CategoryItem) => {
    setEditingCategory(record);
    form.setFieldsValue({ category: record.name });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      setTableLoading(true);
      await deleteCategory(id);
      message.success("Category deleted successfully");
      await fetchCategories();
    } catch (error: any) {
      console.error("Failed to delete category", error);
      message.error(error.message || "Failed to delete category");
    } finally {
      setTableLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
    setEditingCategory(null);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (editingCategory) {
        await updateCategory(editingCategory.id, { name: values.category });
        message.success("Category updated successfully!");
      } else {
        await createCategory({ name: values.category });
        message.success("Category created successfully!");
      }

      form.resetFields();
      setIsModalOpen(false);
      setEditingCategory(null);
      await fetchCategories();

    } catch (err: any) {
      console.error(err);
      if (err?.errorFields) return;
      message.error(err.message || `Failed to ${editingCategory ? 'update' : 'create'} category`);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: <span className="font-semi">Category Name</span>,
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
      render: (_: any, record: CategoryItem) => (
        <div className="flex gap-5">
          <Button
            type="link"
            icon={<MdEdit size={18} color="black" />}
            size="small"
            onClick={() => handleEdit(record)}
          />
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
        </div>
      ),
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
        dataSource={filteredCategories}
        loading={tableLoading}
        pagination={{
          defaultPageSize: 50,
          pageSizeOptions: ["10", "20", "50", "100"],
          showSizeChanger: true,
        }}
        rowKey="id"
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
                rules={[{ required: true, message: "Please enter category name" }]}
              >
                <Input placeholder="Enter category name" size="large" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};
export default Category;
