import { Button, Col, Descriptions, Form, Image, Input, InputNumber, Modal, Popconfirm, Row, Table, Upload, message } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { FaEye } from "react-icons/fa";
import { IoIosSearch } from "react-icons/io";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
// import { GET, POST, PATCH, DELETE } from "../../components/api";
import {
    getItems,
    createItem,
    updateItem,
    deleteItem,
    fileToDataUrl,
    type ItemRecord,
} from "../../utils/localStorageDb";

const { TextArea } = Input;

const DEFAULT_ITEM_PLACEHOLDER =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='10'>No Img</text></svg>";

const Items = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [form] = Form.useForm();
    const [itemData, setItemData] = useState<ItemRecord[]>([]);
    const [tableLoading, setTableLoading] = useState(false);
    const [editingItem, setEditingItem] = useState<ItemRecord | null>(null);
    const [selectedItem, setSelectedItem] = useState<ItemRecord | null>(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    // const ITEMS_ENDPOINT = import.meta.env.VITE_ITEMS_ENDPOINT;

    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
        pageSizeOptions: ["5", "10", "20", "50"],
        showSizeChanger: true,
    });

    const fetchItems = async (page = 1, pageSize = 10, search = "") => {
        setTableLoading(true);
        try {
            // const res = await GET(ITEMS_ENDPOINT, { page, pageSize, search });
            const res = getItems({ page, pageSize, search });
            if (res?.data) {
                setItemData(res.data);
                setPagination({
                    current: page,
                    pageSize: pageSize,
                    total: res.total || res.data.length,
                    pageSizeOptions: ["5", "10", "20", "50"],
                    showSizeChanger: true,
                });
            } else if (Array.isArray(res)) {
                setItemData(res);
                setPagination({
                    ...pagination,
                    total: res.length,
                    pageSizeOptions: ["5", "10", "20", "50"],
                    showSizeChanger: true,
                });
            }
        } catch (error) {
            console.error("Failed to fetch items", error);
            message.error("Failed to fetch items");
        } finally {
            setTableLoading(false);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchItems(1, pagination.pageSize, searchTerm);
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleTableChange = (newPagination: { current?: number; pageSize?: number }) => {
        fetchItems(newPagination.current || 1, newPagination.pageSize || 10, searchTerm);
    };

    const showModal = () => {
        setEditingItem(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleView = (record: ItemRecord) => {
        setSelectedItem(record);
        setIsViewModalOpen(true);
    };

    const handleEdit = (record: ItemRecord) => {
        setEditingItem(record);
        form.setFieldsValue({
            name: record.name,
            description: record.description,
            price: record.price,
            offerPrice: record.offerPrice ?? undefined,
            images: (record.images || []).slice(0, 2).map((img, idx) => ({
                uid: `-${idx + 1}`,
                name: `item-image-${idx + 1}`,
                status: "done",
                url: img,
                response: img,
            })),
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            setTableLoading(true);
            // await DELETE(`${ITEMS_ENDPOINT}/${id}`);
            deleteItem(id);
            message.success("Item deleted successfully");
            fetchItems(pagination.current, pagination.pageSize, searchTerm);
        } catch (error: unknown) {
            console.error("Failed to delete item", error);
            const errMsg = error instanceof Error ? error.message : "Failed to delete item";
            message.error(errMsg);
        } finally {
            setTableLoading(false);
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        form.resetFields();
        setEditingItem(null);
    };

    const handleImageUpload = async ({ file, onSuccess, onError }: any) => {
        if (file.size / 1024 / 1024 > 2) {
            message.error(`${file.name} must be smaller than 2MB!`);
            onError?.("File too large");
            return;
        }

        setUploadLoading(true);
        try {
            // const formData = new FormData();
            // formData.append("file", file);
            // const response = await uploadImage(uploadEndpoint, formData);
            const dataUrl = await fileToDataUrl(file);
            onSuccess?.(dataUrl);
            message.success(`${file.name} saved locally`);
        } catch (error: unknown) {
            console.error("Image upload error:", error);
            message.error(`${file.name} upload failed.`);
            onError?.(error);
        } finally {
            setUploadLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const imageList: string[] = Array.isArray(values.images)
                ? values.images
                    .map((f: { response?: string; url?: string }) => f.response || f.url)
                    .filter((url: string | undefined): url is string => Boolean(url))
                    .slice(0, 2)
                : [];

            const offerPriceValue =
                values.offerPrice !== undefined && values.offerPrice !== null
                    ? Number(values.offerPrice)
                    : null;

            if (editingItem) {
                // await PATCH(`${ITEMS_ENDPOINT}/${editingItem.id}`, {
                //   name: values.name,
                //   description: values.description,
                //   price: Number(values.price ?? 0),
                //   offerPrice: offerPriceValue,
                //   images: imageList,
                // });
                updateItem(editingItem.id, {
                    name: values.name,
                    description: values.description,
                    price: Number(values.price ?? 0),
                    offerPrice: offerPriceValue,
                    images: imageList,
                });
                message.success("Item updated successfully!");
            } else {
                // await POST(`${ITEMS_ENDPOINT}`, {
                //   name: values.name,
                //   description: values.description,
                //   price: Number(values.price ?? 0),
                //   offerPrice: offerPriceValue,
                //   images: imageList,
                // });
                createItem({
                    name: values.name,
                    description: values.description,
                    price: Number(values.price ?? 0),
                    offerPrice: offerPriceValue,
                    images: imageList,
                });
                message.success("Item created successfully!");
            }

            form.resetFields();
            setIsModalOpen(false);
            setEditingItem(null);
            fetchItems(pagination.current, pagination.pageSize, searchTerm);
        } catch (err: unknown) {
            console.error(err);
            if (err && typeof err === "object" && "errorFields" in err) return;
            const errMsg =
                err instanceof Error
                    ? err.message
                    : `Failed to ${editingItem ? "update" : "create"} item`;
            message.error(errMsg);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            title: <span className="font-semi">Images</span>,
            dataIndex: "images",
            key: "images",
            width: 150,
            render: (images: string[]) =>
                images && images.length > 0 ? (
                    <Image.PreviewGroup>
                        <div className="flex gap-2">
                            {images.slice(0, 2).map((img, idx) => (
                                <Image
                                    key={idx}
                                    width={48}
                                    height={48}
                                    src={img}
                                    className="rounded-lg object-cover border"
                                />
                            ))}
                        </div>
                    </Image.PreviewGroup>
                ) : (
                    <Image
                        width={48}
                        height={48}
                        src={DEFAULT_ITEM_PLACEHOLDER}
                        className="rounded-lg object-cover border"
                    />
                ),
        },
        {
            title: <span className="font-semi">Item Name</span>,
            dataIndex: "name",
            key: "name",
            render: (name: string) => (
                <span className="font-local2 font-semibold text-gray-900">{name}</span>
            ),
        },
        {
            title: <span className="font-semi">Price</span>,
            dataIndex: "price",
            key: "price",
            width: 120,
            render: (price: number) => (
                <span className="font-local2 font-semibold text-gray-700">₹{price ?? 0}</span>
            ),
        },
        {
            title: <span className="font-semi">Offer Price</span>,
            dataIndex: "offerPrice",
            key: "offerPrice",
            width: 130,
            render: (offerPrice?: number | null) =>
                offerPrice !== undefined && offerPrice !== null ? (
                    <span className="font-local2 font-semibold text-[#007575]">₹{offerPrice}</span>
                ) : (
                    <span className="text-gray-400">N/A</span>
                ),
        },
        {
            title: <span className="font-semi">Description</span>,
            dataIndex: "description",
            key: "description",
            render: (description: string) => (
                <span className="font-local2 text-gray-600 line-clamp-2">{description}</span>
            ),
        },
        {
            title: <span className="font-semi">Actions</span>,
            key: "actions",
            width: 200,
            render: (_: unknown, record: ItemRecord) => (
                <div className="flex gap-4">
                    <Button
                        type="link"
                        icon={<FaEye size={18} color="black" />}
                        size="small"
                        onClick={() => handleView(record)}
                    />
                    <Button
                        type="link"
                        icon={<MdEdit size={18} color="black" />}
                        size="small"
                        onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title="Are you sure to delete this item?"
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
            <PageHeader title="Items" backButton={true}>
                <Input
                    placeholder="Search by Item"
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
                dataSource={itemData}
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
                title={editingItem ? "Edit Item" : "Create New Item"}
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
                                rules={[{ required: true, message: "Please enter item name" }]}
                            >
                                <Input placeholder="Enter item name" size="large" />
                            </Form.Item>
                        </Col>

                        <Col md={12} xs={24}>
                            <Form.Item
                                name="price"
                                label="Price"
                                rules={[{ required: true, message: "Please enter item price" }]}
                            >
                                <InputNumber
                                    size="large"
                                    min={0}
                                    prefix="₹"
                                    placeholder="Enter item price"
                                    className="w-full"
                                />
                            </Form.Item>
                        </Col>

                        <Col md={12} xs={24}>
                            <Form.Item
                                name="offerPrice"
                                label="Offer Price"
                            >
                                <InputNumber
                                    size="large"
                                    min={0}
                                    prefix="₹"
                                    placeholder="Enter offer price (optional)"
                                    className="w-full"
                                />
                            </Form.Item>
                        </Col>

                        <Col span={24}>
                            <Form.Item
                                name="description"
                                label="Description"
                                rules={[{ required: true, message: "Please enter item description" }]}
                            >
                                <TextArea rows={3} placeholder="Enter item description" />
                            </Form.Item>
                        </Col>

                        <Col span={24}>
                            <Form.Item
                                name="images"
                                label="Images"
                                valuePropName="fileList"
                                extra="Max size: 2MB per image. Maximum 2 images only."
                                rules={[{ required: true, message: "Please upload at least 1 image (max 2)" }]}
                                getValueFromEvent={(e) => {
                                    if (Array.isArray(e)) return e.slice(0, 2);
                                    return e?.fileList?.slice(0, 2);
                                }}
                            >
                                <Upload
                                    listType="picture-card"
                                    multiple
                                    maxCount={2}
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

            <Modal
                title="Item Details"
                open={isViewModalOpen}
                onCancel={() => {
                    setIsViewModalOpen(false);
                    setSelectedItem(null);
                }}
                footer={null}
                width={650}
                centered
            >
                {selectedItem && (
                    <div className="space-y-4 py-2">
                        <Descriptions bordered column={1} size="small">
                            <Descriptions.Item label="Name">{selectedItem.name}</Descriptions.Item>
                            <Descriptions.Item label="Price">
                                <span className="font-semibold text-gray-700">₹{selectedItem.price ?? 0}</span>
                            </Descriptions.Item>
                            <Descriptions.Item label="Offer Price">
                                {selectedItem.offerPrice !== undefined && selectedItem.offerPrice !== null ? (
                                    <span className="font-semibold text-[#007575]">₹{selectedItem.offerPrice}</span>
                                ) : (
                                    <span className="text-gray-400">N/A</span>
                                )}
                            </Descriptions.Item>
                            <Descriptions.Item label="Description">
                                {selectedItem.description}
                            </Descriptions.Item>
                        </Descriptions>

                        {selectedItem.images && selectedItem.images.length > 0 && (
                            <div>
                                <div className="font-semibold text-gray-700 mb-2">Images</div>
                                <Image.PreviewGroup>
                                    <div className="flex gap-3 flex-wrap">
                                        {selectedItem.images.slice(0, 2).map((img, idx) => (
                                            <Image
                                                key={idx}
                                                width={96}
                                                height={96}
                                                src={img}
                                                className="rounded-lg object-cover border"
                                            />
                                        ))}
                                    </div>
                                </Image.PreviewGroup>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </>
    );
};

export default Items;
