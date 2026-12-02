import { Button, Col, Form, Input, Modal, Row, Table, message, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
// import { GET, POST, PATCH, DELETE } from "../../components/api";
import { getTowns, createTown, updateTown, deleteTown } from "../../utils/localStorageDb";

interface TownData {
    id: string;
    name: string;
}

const Announcment = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();
    const [townData, setTownData] = useState<TownData[]>([]);
    const [tableLoading, setTableLoading] = useState(false);
    const [editingTown, setEditingTown] = useState<TownData | null>(null);
    // const TOWN_ENDPOINT = import.meta.env.VITE_TOWN_ENDPOINT;

    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
        pageSizeOptions: ["5", "10", "20", "50"],
        showSizeChanger: true,
    });

    const fetchTowns = async (page = 1, pageSize = 10) => {
        setTableLoading(true);
        try {
            // const res = await GET(TOWN_ENDPOINT, { page, pageSize });
            const res = getTowns({ page, pageSize });
            // Assuming res.data contains the array and res.total contains the count
            // Adjust based on actual API response structure
            if (res?.data) {
                setTownData(res.data);
                setPagination({
                    current: page,
                    pageSize: pageSize,
                    total: res.total || res.data.length, // Fallback if total not provided,
                    pageSizeOptions: ["5", "10", "20", "50"],
                    showSizeChanger: true,
                });
            } else if (Array.isArray(res)) {
                setTownData(res);
                setPagination({
                    ...pagination,
                    total: res.length,
                    pageSizeOptions: ["5", "10", "20", "50"],
                    showSizeChanger: true,
                });
            }

        } catch (error) {
            console.error("Failed to fetch announcements", error);
            message.error("Failed to fetch announcements");
        } finally {
            setTableLoading(false);
        }
    };

    useEffect(() => {
        fetchTowns(pagination.current, pagination.pageSize);
    }, []);

    const showModal = () => {
        setEditingTown(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record: TownData) => {
        setEditingTown(record);
        form.setFieldsValue({ announcement: record.name });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            setTableLoading(true);
            // await DELETE(`${TOWN_ENDPOINT}/${id}`);
            deleteTown(id);
            message.success("Announcement deleted successfully");
            fetchTowns(pagination.current, pagination.pageSize);
        } catch (error: any) {
            console.error("Failed to delete announcement", error);
            message.error(error.message || "Failed to delete announcement");
        } finally {
            setTableLoading(false);
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        form.resetFields();
        setEditingTown(null);
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            if (editingTown) {
                // await PATCH(`${TOWN_ENDPOINT}/${editingTown.id}`, { name: values.announcement });
                updateTown(editingTown.id, { name: values.announcement });
                message.success("Announcement updated successfully!");
            } else {
                // await POST(`${TOWN_ENDPOINT}`, { name: values.announcement });
                createTown({ name: values.announcement });
                message.success("Announcement created successfully!");
            }

            form.resetFields();
            setIsModalOpen(false);
            setEditingTown(null);
            fetchTowns(pagination.current, pagination.pageSize);

        } catch (err: any) {
            console.error(err);
            message.error(err.message || `Failed to ${editingTown ? 'update' : 'create'} announcement`);
        } finally {
            setLoading(false);
        }
    };

    const handleTableChange = (newPagination: any) => {
        fetchTowns(newPagination.current, newPagination.pageSize);
    };

    const columns = [
        {
            title: <span className="font-semi">Announcement</span>,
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
            render: (_: any, record: TownData) => (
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
                dataSource={townData}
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
                title={editingTown ? "Edit Announcement" : "Create New Announcement"}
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
                                name="announcement"
                                rules={[{ required: true, message: "Please enter announcement" }]}
                            >
                                <Input placeholder="Enter announcement" size="large" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        </>
    );
};
export default Announcment;