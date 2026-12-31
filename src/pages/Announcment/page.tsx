import { Button, Col, Form, Input, Modal, Row, Table, Switch, message, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import TablePagination from "../../components/TablePagination";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { IoIosSearch } from "react-icons/io";
// import { GET, POST, PATCH, DELETE } from "../../components/api";
import {
    getAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
} from "../../utils/supabaseDb";
import type { Announcement } from "../../types/database";

const Announcment = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();
    const [allAnnouncements, setAllAnnouncements] = useState<Announcement[]>([]);
    const [tableLoading, setTableLoading] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(50);
    // const TOWN_ENDPOINT = import.meta.env.VITE_TOWN_ENDPOINT;

    const fetchAnnouncements = async () => {
        setTableLoading(true);
        try {
            // const res = await GET(TOWN_ENDPOINT, { page, pageSize });
            const data = await getAnnouncements();
            setAllAnnouncements(data);
        } catch (error: any) {
            console.error("Failed to fetch announcements", error);
            message.error(error?.message || "Failed to fetch announcements");
        } finally {
            setTableLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const filteredAnnouncements = allAnnouncements.filter((item) =>
        item.text.toLowerCase().includes(searchTerm.trim().toLowerCase())
    );
    const safePage = Math.max(
        1,
        Math.min(page, Math.ceil(filteredAnnouncements.length / pageSize) || 1)
    );
    const paginatedAnnouncements = filteredAnnouncements.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const showModal = () => {
        setEditingAnnouncement(null);
        form.resetFields();
        form.setFieldsValue({ is_active: true });
        setIsModalOpen(true);
    };

    const handleEdit = (record: Announcement) => {
        setEditingAnnouncement(record);
        form.setFieldsValue({
            text: record.text,
            is_active: record.is_active ?? true,
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            setTableLoading(true);
            // await DELETE(`${TOWN_ENDPOINT}/${id}`);
            await deleteAnnouncement(id);
            message.success("Announcement deleted successfully");
            await fetchAnnouncements();
        } catch (error: any) {
            console.error("Failed to delete announcement", error);
            message.error(error?.message || "Failed to delete announcement");
        } finally {
            setTableLoading(false);
        }
    };

    const handleToggleActive = async (id: string, checked: boolean) => {
        try {
            setTableLoading(true);
            await updateAnnouncement(id, { is_active: checked });
            message.success(`Announcement ${checked ? "activated" : "deactivated"} successfully`);
            await fetchAnnouncements();
        } catch (error: any) {
            console.error("Failed to update announcement status", error);
            message.error(error?.message || "Failed to update announcement status");
        } finally {
            setTableLoading(false);
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        form.resetFields();
        setEditingAnnouncement(null);
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            if (editingAnnouncement) {
                // await PATCH(`${TOWN_ENDPOINT}/${editingAnnouncement.id}`, { name: values.text });
                await updateAnnouncement(editingAnnouncement.id, {
                    text: values.text,
                    is_active: values.is_active ?? true,
                });
                message.success("Announcement updated successfully!");
            } else {
                // await POST(`${TOWN_ENDPOINT}`, { name: values.text });
                await createAnnouncement({
                    text: values.text,
                    is_active: values.is_active ?? true,
                });
                message.success("Announcement created successfully!");
            }

            form.resetFields();
            setIsModalOpen(false);
            setEditingAnnouncement(null);
            await fetchAnnouncements();

        } catch (err: any) {
            console.error(err);
            if (err?.errorFields) return;
            message.error(err?.message || `Failed to ${editingAnnouncement ? 'update' : 'create'} announcement`);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            title: <span className="font-semi">Announcement</span>,
            dataIndex: "text",
            key: "text",
            render: (text: string) => (
                <span className="font-local2 font-semibold text-gray-900">{text}</span>
            ),
        },
        {
            title: <span className="font-semi">Status</span>,
            dataIndex: "is_active",
            key: "is_active",
            width: 140,
            render: (isActive: boolean | undefined, record: Announcement) => (
                <Switch
                    checked={isActive ?? true}
                    onChange={(checked) => handleToggleActive(record.id, checked)}
                    checkedChildren="Active"
                    unCheckedChildren="Inactive"
                />
            ),
        },
        {
            title: <span className="font-semi">Actions</span>,
            key: "actions",
            width: 200,
            render: (_: any, record: Announcement) => (
                <div className="flex gap-5">
                    <Button
                        type="link"
                        icon={<MdEdit size={18} color="black" />}
                        size="small"
                        onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title="Are you sure to delete this announcement?"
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
            <PageHeader title="Announcement" backButton={true}>
                <Input
                    placeholder="Search by Announcement"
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
                dataSource={paginatedAnnouncements}
                loading={tableLoading}
                pagination={false}
                rowKey="id"
            />
            <TablePagination
                page={safePage}
                pageSize={pageSize}
                totalCount={filteredAnnouncements.length}
                label="announcements"
                pageSizeOptions={[10, 20, 50, 100]}
                onChange={(newPage, newPageSize) => {
                    setPage(newPage);
                    setPageSize(newPageSize);
                }}
            />

            <Modal
                title={editingAnnouncement ? "Edit Announcement" : "Create New Announcement"}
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
                <Form form={form} layout="vertical" initialValues={{ is_active: true }}>
                    <Row gutter={16}>
                        <Col span={24}>
                            <Form.Item
                                name="text"
                                label="Announcement"
                                rules={[{ required: true, message: "Please enter announcement" }]}
                            >
                                <Input placeholder="Enter announcement" size="large" />
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item
                                name="is_active"
                                label="Active Status"
                                valuePropName="checked"
                            >
                                <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        </>
    );
};
export default Announcment;
