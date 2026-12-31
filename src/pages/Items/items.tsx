import { Button, Col, Descriptions, Form, Image, Input, InputNumber, Modal, Popconfirm, Row, Select, Table, Tag, Upload, message } from "antd";
import type { UploadFile } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import TablePagination from "../../components/TablePagination";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { FaEye } from "react-icons/fa";
import { IoIosSearch } from "react-icons/io";
import { PlusOutlined } from "@ant-design/icons";
// import { GET, POST, PATCH, DELETE } from "../../components/api";
import {
    getItems,
    createItem,
    updateItem,
    updateItemStock,
    deleteItem,
    getCategories,
    getHighlightBadges,
} from "../../utils/supabaseDb";
import { uploadImageToCloudinary } from "../../utils/cloudinaryUpload";
import type { Category, HighlightBadge, Item } from "../../types/database";

const { TextArea } = Input;

const DEFAULT_ITEM_PLACEHOLDER =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='10'>No Img</text></svg>";

const Items = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();
    const [items, setItems] = useState<Item[]>([]);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [total, setTotal] = useState(0);
    const [tableLoading, setTableLoading] = useState(false);
    const [editingItem, setEditingItem] = useState<Item | null>(null);
    const [selectedItem, setSelectedItem] = useState<Item | null>(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
    const [categories, setCategories] = useState<Category[]>([]);
    const [badges, setBadges] = useState<HighlightBadge[]>([]);
    const [dropdownLoading, setDropdownLoading] = useState(false);
    const [updatingStockIds, setUpdatingStockIds] = useState<Record<string, boolean>>({});
    // const ITEMS_ENDPOINT = import.meta.env.VITE_ITEMS_ENDPOINT;

    const fetchDropdownData = async () => {
        setDropdownLoading(true);
        try {
            const [catData, badgeData] = await Promise.all([
                getCategories(),
                getHighlightBadges(),
            ]);
            setCategories(catData);
            setBadges(badgeData);
        } catch (error: unknown) {
            console.error("Failed to fetch dropdown data", error);
            const errMsg =
                error instanceof Error ? error.message : "Failed to load categories and badges";
            message.error(errMsg);
        } finally {
            setDropdownLoading(false);
        }
    };

    const fetchItems = async (
        currentPage = page,
        currentPageSize = pageSize,
        search = debouncedSearch,
        categoryId = selectedCategory
    ) => {
        setTableLoading(true);
        try {
            // const res = await GET(ITEMS_ENDPOINT, { page: currentPage, pageSize: currentPageSize, search, categoryId });
            const res = await getItems({
                page: currentPage,
                pageSize: currentPageSize,
                search,
                categoryId: categoryId || "",
            });
            setItems(res.data);
            setTotal(res.total);
        } catch (error: unknown) {
            console.error("Failed to fetch items", error);
            const errMsg = error instanceof Error ? error.message : "Failed to fetch items";
            message.error(errMsg);
        } finally {
            setTableLoading(false);
        }
    };

    useEffect(() => {
        fetchDropdownData();
    }, []);

    useEffect(() => {
        if (searchTerm === "") {
            setDebouncedSearch("");
            setPage(1);
            return;
        }

        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setPage(1);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        fetchItems(page, pageSize, debouncedSearch, selectedCategory);
    }, [page, pageSize, debouncedSearch, selectedCategory]);

    const showModal = () => {
        setEditingItem(null);
        form.resetFields();
        form.setFieldsValue({ in_stock: true });
        setIsModalOpen(true);
        fetchDropdownData();
    };

    const handleView = (record: Item) => {
        setSelectedItem(record);
        setIsViewModalOpen(true);
    };

    const handleEdit = (record: Item) => {
        setEditingItem(record);
        const existingFiles: UploadFile[] = (record.images || [])
            .slice(0, 3)
            .map((img, idx) => ({
                uid: `-${idx + 1}`,
                name: `item-image-${idx + 1}`,
                status: "done",
                url: img,
            }));

        form.setFieldsValue({
            name: record.name,
            description: record.description ?? "",
            price: record.price,
            offerPrice: record.offer_price ?? undefined,
            category_id: record.category_id ?? undefined,
            highlight_badge_ids: record.highlight_badge_ids ?? [],
            in_stock: record.in_stock ?? true,
            images: existingFiles,
        });
        setIsModalOpen(true);
        fetchDropdownData();
    };

    const handleDelete = async (id: string) => {
        try {
            setTableLoading(true);
            // await DELETE(`${ITEMS_ENDPOINT}/${id}`);
            await deleteItem(id);
            message.success("Item deleted successfully");
            await fetchItems(page, pageSize, debouncedSearch, selectedCategory);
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

            const fileList: UploadFile[] = Array.isArray(values.images)
                ? values.images.slice(0, 3)
                : [];

            const preservedUrls: string[] = fileList
                .filter((f) => !f.originFileObj && typeof f.url === "string")
                .map((f) => f.url as string);

            const newFiles: File[] = fileList
                .map((f) => f.originFileObj as File | undefined)
                .filter((file): file is File => Boolean(file));

            const uploadedUrls =
                newFiles.length > 0
                    ? await Promise.all(newFiles.map((file) => uploadImageToCloudinary(file)))
                    : [];

            const imageList: string[] = [...preservedUrls, ...uploadedUrls].slice(0, 3);

            const offerPriceValue =
                values.offerPrice !== undefined && values.offerPrice !== null
                    ? Number(values.offerPrice)
                    : null;

            const itemPayload = {
                name: values.name,
                description: values.description,
                price: Number(values.price ?? 0),
                offer_price: offerPriceValue,
                category_id: values.category_id || null,
                highlight_badge_ids: values.highlight_badge_ids || [],
                in_stock: values.in_stock ?? true,
                images: imageList,
            };

            if (editingItem) {
                // await PATCH(`${ITEMS_ENDPOINT}/${editingItem.id}`, itemPayload);
                await updateItem(editingItem.id, itemPayload);
                message.success("Item updated successfully!");
            } else {
                // await POST(`${ITEMS_ENDPOINT}`, itemPayload);
                await createItem(itemPayload);
                message.success("Item created successfully!");
            }

            form.resetFields();
            setIsModalOpen(false);
            setEditingItem(null);
            await fetchItems(page, pageSize, debouncedSearch, selectedCategory);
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

    const handleStockChange = async (item: Item, nextInStock: boolean) => {
        const previousInStock = item.in_stock ?? true;

        setItems((prev) =>
            prev.map((row) =>
                row.id === item.id ? { ...row, in_stock: nextInStock } : row
            )
        );
        setSelectedItem((prev) =>
            prev && prev.id === item.id ? { ...prev, in_stock: nextInStock } : prev
        );
        setUpdatingStockIds((prev) => ({ ...prev, [item.id]: true }));

        try {
            // await PATCH(`${ITEMS_ENDPOINT}/${item.id}`, { in_stock: nextInStock });
            await updateItemStock(item.id, nextInStock);
            message.success(
                `${item.name} marked as ${nextInStock ? "In Stock" : "Out of Stock"}`
            );
        } catch (error: unknown) {
            console.error("Failed to update item stock status", error);
            setItems((prev) =>
                prev.map((row) =>
                    row.id === item.id ? { ...row, in_stock: previousInStock } : row
                )
            );
            setSelectedItem((prev) =>
                prev && prev.id === item.id ? { ...prev, in_stock: previousInStock } : prev
            );
            const errMsg =
                error instanceof Error ? error.message : "Failed to update stock status";
            message.error(errMsg);
        } finally {
            setUpdatingStockIds((prev) => {
                const next = { ...prev };
                delete next[item.id];
                return next;
            });
        }
    };

    const columns = [
        {
            title: <span className="font-semi">Images</span>,
            dataIndex: "images",
            key: "images",
            width: 100,
            render: (images: string[] | undefined) => (
                <Image
                    width={48}
                    height={48}
                    src={images && images.length > 0 ? images[0] : DEFAULT_ITEM_PLACEHOLDER}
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
            title: <span className="font-semi">Category</span>,
            dataIndex: "category_id",
            key: "category_id",
            render: (categoryId?: string | null) => {
                const matched = categories.find((c) => c.id === categoryId);
                return (
                    <span className="font-local2 text-gray-700">
                        {matched?.name || <span className="text-gray-400">N/A</span>}
                    </span>
                );
            },
        },
        {
            title: <span className="font-semi">Highlight Badges</span>,
            dataIndex: "highlight_badge_ids",
            key: "highlight_badge_ids",
            render: (badgeIds?: string[]) => {
                const matchedBadges = (badgeIds || [])
                    .map((id) => badges.find((b) => b.id === id))
                    .filter((b): b is HighlightBadge => Boolean(b));

                return matchedBadges.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                        {matchedBadges.map((badge) => (
                            <Tag key={badge.id} color="cyan" className="m-0">
                                {badge.name}
                            </Tag>
                        ))}
                    </div>
                ) : (
                    <span className="text-gray-400">None</span>
                );
            },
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
            dataIndex: "offer_price",
            key: "offer_price",
            width: 130,
            render: (offerPrice?: number | null) =>
                offerPrice !== undefined && offerPrice !== null ? (
                    <span className="font-local2 font-semibold text-[#007575]">₹{offerPrice}</span>
                ) : (
                    <span className="text-gray-400">N/A</span>
                ),
        },
        {
            title: <span className="font-semi">Stock Status</span>,
            dataIndex: "in_stock",
            key: "in_stock",
            width: 150,
            render: (inStock: boolean | undefined, record: Item) => {
                const isInStock = inStock ?? true;
                const isUpdating = Boolean(updatingStockIds[record.id]);
                return (
                    <select
                        value={isInStock ? "true" : "false"}
                        disabled={isUpdating}
                        onChange={(e) =>
                            handleStockChange(record, e.target.value === "true")
                        }
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold outline-none cursor-pointer transition-colors ${
                            isUpdating ? "opacity-60 cursor-not-allowed" : ""
                        } ${
                            isInStock
                                ? "bg-green-50 text-green-700 border-green-200 hover:border-green-300"
                                : "bg-rose-50 text-rose-700 border-rose-200 hover:border-rose-300"
                        }`}
                    >
                        <option value="true">In Stock</option>
                        <option value="false">Out of Stock</option>
                    </select>
                );
            },
        },
        {
            title: <span className="font-semi">Description</span>,
            dataIndex: "description",
            key: "description",
            render: (description?: string | null) => (
                <span className="font-local2 text-gray-600 line-clamp-2">{description || "-"}</span>
            ),
        },
        {
            title: <span className="font-semi">Actions</span>,
            key: "actions",
            width: 200,
            render: (_: unknown, record: Item) => (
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
                <Select
                    placeholder="Category"
                    style={{ width: 160 }}
                    options={categories.map((cat) => ({
                        label: cat.name,
                        value: cat.id,
                    }))}
                    allowClear
                    onChange={(val) => {
                        setSelectedCategory(val);
                        setPage(1);
                    }}
                    value={selectedCategory}
                />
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
                dataSource={items}
                loading={tableLoading}
                pagination={false}
                rowKey="id"
            />
            <TablePagination
                page={page}
                pageSize={pageSize}
                totalCount={total}
                label="items"
                pageSizeOptions={[20, 50, 100]}
                onChange={(newPage, newPageSize) => {
                    setPage(newPage);
                    setPageSize(newPageSize);
                }}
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
                <Form form={form} layout="vertical" initialValues={{ in_stock: true }}>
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
                            <Form.Item name="category_id" label="Category">
                                <Select
                                    allowClear
                                    size="large"
                                    placeholder="Select category"
                                    loading={dropdownLoading}
                                    showSearch
                                    filterOption={(input, option) =>
                                        String(option?.label ?? "")
                                            .toLowerCase()
                                            .includes(input.toLowerCase())
                                    }
                                    options={categories.map((cat) => ({
                                        label: cat.name,
                                        value: cat.id,
                                    }))}
                                />
                            </Form.Item>
                        </Col>

                        <Col md={12} xs={24}>
                            <Form.Item name="highlight_badge_ids" label="Highlight Badges">
                                <Select
                                    mode="multiple"
                                    allowClear
                                    size="large"
                                    placeholder="Select highlight badges"
                                    loading={dropdownLoading}
                                    showSearch
                                    filterOption={(input, option) =>
                                        String(option?.label ?? "")
                                            .toLowerCase()
                                            .includes(input.toLowerCase())
                                    }
                                    options={badges.map((badge) => ({
                                        label: badge.name,
                                        value: badge.id,
                                    }))}
                                />
                            </Form.Item>
                        </Col>

                        <Col md={8} xs={24}>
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

                        <Col md={8} xs={24}>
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

                        <Col md={8} xs={24}>
                            <Form.Item
                                name="in_stock"
                                label="Stock Status"
                                initialValue={true}
                            >
                                <Select
                                    size="large"
                                    options={[
                                        { label: "In Stock", value: true },
                                        { label: "Out of Stock", value: false },
                                    ]}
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
                                extra="Max size: 2MB per image. Maximum 3 images only."
                                rules={[{ required: true, message: "Please upload at least 1 image (max 3)" }]}
                                getValueFromEvent={(e) => {
                                    if (Array.isArray(e)) return e.slice(0, 3);
                                    return e?.fileList?.slice(0, 3);
                                }}
                            >
                                <Upload
                                    listType="picture-card"
                                    multiple
                                    maxCount={3}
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
                            <Descriptions.Item label="Category">
                                {categories.find((c) => c.id === selectedItem.category_id)?.name || "N/A"}
                            </Descriptions.Item>
                            <Descriptions.Item label="Highlight Badges">
                                {(selectedItem.highlight_badge_ids || []).length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                        {(selectedItem.highlight_badge_ids || [])
                                            .map((id) => badges.find((b) => b.id === id))
                                            .filter((b): b is HighlightBadge => Boolean(b))
                                            .map((badge) => (
                                                <Tag key={badge.id} color="cyan" className="m-0">
                                                    {badge.name}
                                                </Tag>
                                            ))}
                                    </div>
                                ) : (
                                    "None"
                                )}
                            </Descriptions.Item>
                            <Descriptions.Item label="Price">
                                <span className="font-semibold text-gray-700">₹{selectedItem.price ?? 0}</span>
                            </Descriptions.Item>
                            <Descriptions.Item label="Offer Price">
                                {selectedItem.offer_price !== undefined && selectedItem.offer_price !== null ? (
                                    <span className="font-semibold text-[#007575]">₹{selectedItem.offer_price}</span>
                                ) : (
                                    <span className="text-gray-400">N/A</span>
                                )}
                            </Descriptions.Item>
                            <Descriptions.Item label="Stock Status">
                                <Tag color={(selectedItem.in_stock ?? true) ? "green" : "red"} className="m-0">
                                    {(selectedItem.in_stock ?? true) ? "In Stock" : "Out of Stock"}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Description">
                                {selectedItem.description || "-"}
                            </Descriptions.Item>
                        </Descriptions>

                        {selectedItem.images && selectedItem.images.length > 0 && (
                            <div>
                                <div className="font-semibold text-gray-700 mb-2">Images</div>
                                <Image.PreviewGroup>
                                    <div className="flex gap-3 flex-wrap">
                                        {selectedItem.images.slice(0, 3).map((img, idx) => (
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
