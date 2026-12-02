import {
    Button,
    Input,
    Select,
    Table,
    Tag,
    Modal,
    message,
    Divider,
    Image,
    Row,
    Col,
    Switch,
    Popconfirm,
} from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { IoIosSearch } from "react-icons/io";
import { useNavigate } from "react-router-dom";
// import { GET, PATCH } from "../../components/api";
import {
    getServices,
    getCategories,
    getHighlightBadges,
    updateServiceStatus,
    deleteService,
    type ServiceRecord,
    type HighlightBadgeRecord,
} from "../../utils/localStorageDb";
import { FaEye } from "react-icons/fa";

const DEFAULT_PRODUCT_PLACEHOLDER =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='12'>No Image</text></svg>";

const ProductDetails = ({ product }: { product: ServiceRecord | null }) => {
    if (!product) return null;

    const mainImage = product.productImages?.[0] || DEFAULT_PRODUCT_PLACEHOLDER;

    return (
        <div className="p-4">
            {/* Header Section */}
            <div className="flex items-start gap-4 mb-6">
                <Image
                    width={100}
                    height={100}
                    src={mainImage}
                    className="rounded-lg object-cover border"
                />
                <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 m-0">
                                {product.productTitle}
                            </h1>
                            <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-sm text-gray-500">Service Charge:</span>
                                <span className="text-xl font-bold text-[#007575]">
                                    ₹{product.serviceCharge ?? 0}
                                </span>
                            </div>
                        </div>
                        <Tag color={product.inStock ? "green" : "red"} className="m-0">
                            {product.inStock ? "In Stock" : "Out of Stock"}
                        </Tag>
                    </div>

                    <div className="flex flex-col gap-2 text-sm text-gray-600 mt-3">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900">Category:</span>
                            <span>{product.category?.name || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-900">Highlight Badges:</span>
                            {product.highlightBadges && product.highlightBadges.length > 0 ? (
                                product.highlightBadges.map((badge) => (
                                    <Tag key={badge.id} color="cyan" className="m-0 flex items-center gap-1">
                                        {badge.image && (
                                            <img
                                                src={badge.image}
                                                alt={badge.name}
                                                className="w-4 h-4 rounded object-cover inline-block mr-1"
                                            />
                                        )}
                                        {badge.name}
                                    </Tag>
                                ))
                            ) : (
                                <span className="text-gray-400">None</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Divider />

            <Row gutter={24}>
                <Col span={12}>
                    <h3 className="text-base font-semibold text-gray-800 mb-2 border-b pb-2">
                        Short Description
                    </h3>
                    <p className="text-gray-700 text-sm whitespace-pre-line">
                        {product.shortDescription || "No short description provided."}
                    </p>
                </Col>

                <Col span={12}>
                    <h3 className="text-base font-semibold text-gray-800 mb-2 border-b pb-2">
                        What's Inside the Box
                    </h3>
                    {product.whatsInsideBox && product.whatsInsideBox.length > 0 ? (
                        <ul className="space-y-2 text-sm text-gray-700 list-none pl-0">
                            {product.whatsInsideBox.map((item, idx) => (
                                <li key={idx} className="flex items-center justify-between gap-2 bg-gray-50 px-2.5 py-1.5 rounded border border-gray-100">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={
                                                item.checked !== false
                                                    ? "text-green-600 font-bold"
                                                    : "text-gray-400"
                                            }
                                        >
                                            {item.checked !== false ? "✓" : "○"}
                                        </span>
                                        {item.image && (
                                            <img
                                                src={item.image}
                                                alt={item.label}
                                                className="w-6 h-6 rounded object-cover border"
                                            />
                                        )}
                                        <span>{item.label}</span>
                                    </div>
                                    {item.price !== undefined && item.price !== null && (
                                        <span className="text-xs font-semibold text-[#007575]">
                                            ₹{item.price}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic text-sm">No box items listed.</p>
                    )}
                </Col>
            </Row>

            <Divider />

            {/* Product Images Gallery */}
            {product.productImages && product.productImages.length > 0 && (
                <div>
                    <h3 className="text-base font-semibold text-gray-800 mb-3">
                        Product Images
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        <Image.PreviewGroup>
                            {product.productImages.map((img: string, idx: number) => (
                                <Image
                                    key={idx}
                                    width={110}
                                    height={110}
                                    src={img}
                                    className="object-cover rounded-lg border"
                                />
                            ))}
                        </Image.PreviewGroup>
                    </div>
                </div>
            )}
        </div>
    );
};

const Services = () => {
    const [selectedProduct, setSelectedProduct] = useState<ServiceRecord | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Stock Status Modal State
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [statusToUpdate, setStatusToUpdate] = useState<{ id: string; inStock: boolean } | null>(null);
    const [statusLoading, setStatusLoading] = useState(false);

    const navigate = useNavigate();

    // Data State
    const [products, setProducts] = useState<ServiceRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    const [badges, setBadges] = useState<HighlightBadgeRecord[]>([]);

    // Endpoints
    // const SERVICE_ENDPOINT = import.meta.env.VITE_SERVICE;
    // const CATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_ENDPOINT;
    // const SUBCATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_SUBCATEGORY;

    // Filters & Pagination State
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
    });

    const [filters, setFilters] = useState({
        search: "",
        category: null as string | null,
        highlightBadge: null as string | null,
        inStock: null as boolean | null,
    });

    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm !== filters.search) {
                handleFilterChange("search", searchTerm);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const fetchProducts = async (page = 1, pageSize = 10, currentFilters = filters) => {
        setLoading(true);
        try {
            const query: any = {
                page,
                pageSize,
                search: currentFilters.search || undefined,
                category: currentFilters.category || undefined,
                highlightBadge: currentFilters.highlightBadge || undefined,
            };

            if (currentFilters.inStock !== null) query.inStock = currentFilters.inStock;

            // const res = await GET(SERVICE_ENDPOINT, query);
            const res = getServices(query);

            if (res?.data) {
                setProducts(res.data);
                setPagination({
                    current: page,
                    pageSize: pageSize,
                    total: res.total || res.data.length,
                });
            } else if (Array.isArray(res)) {
                setProducts(res);
                setPagination({ ...pagination, total: res.length });
            }
        } catch (error) {
            console.error("Failed to fetch products", error);
            message.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            // const res = await GET(CATEGORY_ENDPOINT, { pageSize: 100 });
            const res = getCategories({ pageSize: 100 });
            if (res?.data) {
                setCategories(res.data);
            } else if (Array.isArray(res)) {
                setCategories(res);
            }
        } catch (error) {
            console.error("Failed to fetch categories", error);
        }
    };

    const fetchBadges = async () => {
        try {
            // const res = await GET(SUBCATEGORY_ENDPOINT);
            const res = getHighlightBadges({ pageSize: 100 });
            if (res?.data) {
                setBadges(res.data);
            } else if (Array.isArray(res)) {
                setBadges(res);
            }
        } catch (error) {
            console.error("Failed to fetch highlight badges", error);
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
        fetchBadges();
    }, []);

    const handleFilterChange = (key: string, value: any) => {
        const newFilters = { ...filters, [key]: value ?? null };
        setFilters(newFilters);
        fetchProducts(1, pagination.pageSize, newFilters);
    };

    const handleSearch = (e: any) => {
        setSearchTerm(e.target.value);
    };

    const handleView = (record: ServiceRecord) => {
        setSelectedProduct(record);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedProduct(null);
    };

    const openStatusModal = (record: ServiceRecord) => {
        setStatusToUpdate({ id: record.id, inStock: record.inStock });
        setIsStatusModalOpen(true);
    };

    const handleUpdateStatus = async () => {
        if (!statusToUpdate) return;
        setStatusLoading(true);
        try {
            // await PATCH(`${SERVICE_ENDPOINT}/${statusToUpdate.id}/status`, { status: statusToUpdate.inStock });
            updateServiceStatus(statusToUpdate.id, statusToUpdate.inStock);
            message.success("Stock status updated successfully");
            setIsStatusModalOpen(false);
            fetchProducts(pagination.current, pagination.pageSize);
        } catch (error) {
            console.error("Failed to update stock status", error);
        } finally {
            setStatusLoading(false);
        }
    };

    const handleEdit = (record: ServiceRecord) => {
        navigate(`/form/${record.id}`);
    };

    const handleDelete = async (id: string) => {
        try {
            setLoading(true);
            // await DELETE(`${SERVICE_ENDPOINT}/${id}`);
            deleteService(id);
            message.success("Product deleted successfully");
            fetchProducts(pagination.current, pagination.pageSize);
        } catch (error) {
            console.error("Failed to delete product", error);
            message.error("Failed to delete product");
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            title: "Product",
            dataIndex: "productTitle",
            key: "productTitle",
            render: (text: string, record: ServiceRecord) => (
                <div className="flex items-center gap-3">
                    <img
                        src={record.productImages?.[0] || DEFAULT_PRODUCT_PLACEHOLDER}
                        alt={text}
                        className="w-10 h-10 rounded object-cover border"
                    />
                    <span className="font-semibold text-gray-800">{text}</span>
                </div>
            ),
        },
        {
            title: "Category",
            dataIndex: ["category", "name"],
            key: "category",
            render: (_text: string, record: ServiceRecord) => record.category?.name || "N/A",
        },
        {
            title: "Highlight Badges",
            key: "highlightBadges",
            render: (_: any, record: ServiceRecord) =>
                record.highlightBadges && record.highlightBadges.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                        {record.highlightBadges.map((badge) => (
                            <Tag key={badge.id} color="cyan" className="m-0">
                                {badge.name}
                            </Tag>
                        ))}
                    </div>
                ) : (
                    <span className="text-gray-400">None</span>
                ),
        },
        {
            title: "Service Charge",
            key: "serviceCharge",
            render: (_: any, record: ServiceRecord) => (
                <span className="font-semibold text-[#007575]">
                    ₹{record.serviceCharge ?? 0}
                </span>
            ),
        },
        {
            title: "Stock Status",
            dataIndex: "inStock",
            key: "inStock",
            render: (inStock: boolean, record: ServiceRecord) => (
                <Tag
                    color={inStock ? "green" : "red"}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => openStatusModal(record)}
                >
                    {inStock ? "In Stock" : "Out of Stock"}
                </Tag>
            ),
        },
        {
            title: "Actions",
            key: "actions",
            render: (_: any, record: ServiceRecord) => (
                <div className="flex gap-2">
                    <Button
                        type="text"
                        icon={<FaEye size={20} className="text-gray-500 hover:text-blue-500" />}
                        onClick={() => handleView(record)}
                    />
                    <Button
                        type="text"
                        icon={<MdEdit size={18} className="text-gray-500 hover:text-green-500" />}
                        onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title="Are you sure to delete this product?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button
                            type="text"
                            icon={<MdDeleteOutline size={18} color="red" />}
                        />
                    </Popconfirm>
                </div>
            ),
        },
    ];

    const categoryOptions = categories.map((c) => ({ label: c.name, value: c.id }));
    const badgeOptions = badges.map((b) => ({ label: b.name, value: b.id }));

    return (
        <>
            <WelcomeBanner />
            <PageHeader title="Products" backButton={true}>
                <Input
                    placeholder="Search product..."
                    prefix={<IoIosSearch className="text-gray-400" />}
                    allowClear
                    className="border-gray-300 focus:border-gray-300 focus:ring-0 focus:outline-none focus:shadow-none w-56"
                    style={{
                        backgroundColor: "#f9fafb",
                        color: "#374151",
                        border: "1px solid #d1d5db",
                    }}
                    onChange={handleSearch}
                    value={searchTerm}
                />
                <Select
                    placeholder="Category"
                    style={{ width: 150 }}
                    options={categoryOptions}
                    allowClear
                    onChange={(val) => handleFilterChange("category", val)}
                    value={filters.category}
                />
                <Select
                    placeholder="Highlight Badge"
                    style={{ width: 160 }}
                    options={badgeOptions}
                    allowClear
                    onChange={(val) => handleFilterChange("highlightBadge", val)}
                    value={filters.highlightBadge}
                />
                <Select
                    placeholder="Stock Status"
                    style={{ width: 140 }}
                    options={[
                        { label: "In Stock", value: true },
                        { label: "Out of Stock", value: false },
                    ]}
                    allowClear
                    onChange={(val) => handleFilterChange("inStock", val)}
                    value={filters.inStock}
                />
                <Button
                    type="primary"
                    style={{ backgroundColor: "#35D18B", borderColor: "#35D18B", color: "white" }}
                    className="font-local2"
                    onClick={() => navigate("/form")}
                >
                    Create
                </Button>
            </PageHeader>

            <Table
                columns={columns}
                dataSource={products}
                rowKey="id"
                loading={loading}
                pagination={{
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                    total: pagination.total,
                    onChange: (page, pageSize) => fetchProducts(page, pageSize),
                    showSizeChanger: true,
                }}
            />

            <Modal
                title="Product Details"
                open={isModalOpen}
                onCancel={handleCloseModal}
                footer={null}
                width={800}
                centered
            >
                <ProductDetails product={selectedProduct} />
            </Modal>

            {/* Stock Status Update Modal */}
            <Modal
                title="Update Stock Status"
                open={isStatusModalOpen}
                onCancel={() => setIsStatusModalOpen(false)}
                onOk={handleUpdateStatus}
                confirmLoading={statusLoading}
                okText="Update"
                centered
                width={400}
                okButtonProps={{
                    style: { backgroundColor: "#35D18B", borderColor: "#35D18B", color: "white" },
                }}
            >
                <div className="py-4 flex flex-col items-center gap-4">
                    <p className="text-gray-600">Toggle the switch to update product availability.</p>
                    <div className="flex items-center gap-3">
                        <span className={`font-medium ${!statusToUpdate?.inStock ? "text-red-500" : "text-gray-400"}`}>
                            Out of Stock
                        </span>
                        <Switch
                            checked={statusToUpdate?.inStock}
                            onChange={(checked) =>
                                setStatusToUpdate((prev) => (prev ? { ...prev, inStock: checked } : null))
                            }
                        />
                        <span className={`font-medium ${statusToUpdate?.inStock ? "text-green-500" : "text-gray-400"}`}>
                            In Stock
                        </span>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default Services;
