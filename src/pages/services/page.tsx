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
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { MdDeleteOutline, MdEdit } from "react-icons/md";
import { IoIosSearch } from "react-icons/io";
import { useNavigate } from "react-router-dom";
// import { GET, PATCH } from "../../components/api";
import {
    getHampers,
    getCategories,
    getHighlightBadges,
    getAllItems,
    updateHamperStock,
    deleteHamper,
} from "../../utils/supabaseDb";
import type {
    Hamper,
    Category,
    HighlightBadge,
    Item,
} from "../../types/database";
import { FaEye } from "react-icons/fa";

const DEFAULT_PRODUCT_PLACEHOLDER =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='12'>No Image</text></svg>";

const getEffectiveItemPrice = (item: Item): number =>
    item.offer_price != null && item.offer_price < item.price
        ? Number(item.offer_price)
        : Number(item.price ?? 0);

interface ProductDetailsProps {
    product: Hamper | null;
    categories: Category[];
    badges: HighlightBadge[];
    itemsList: Item[];
}

const ProductDetails = ({
    product,
    categories,
    badges,
    itemsList,
}: ProductDetailsProps) => {
    if (!product) return null;

    const mainImage = product.images?.[0] || DEFAULT_PRODUCT_PLACEHOLDER;
    const matchedCategory = categories.find((c) => c.id === product.category_id);
    const matchedBadges = (product.highlight_badge_ids || [])
        .map((id) => badges.find((b) => b.id === id))
        .filter((b): b is HighlightBadge => Boolean(b));
    const itemMap = new Map(itemsList.map((it) => [it.id, it]));
    const includedItems = (product.item_ids || [])
        .map((id) => itemMap.get(id))
        .filter((it): it is Item => Boolean(it));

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
                                {product.name}
                            </h1>
                            <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 inline-flex flex-wrap items-center gap-4 text-sm">
                                <div>
                                    <span className="text-gray-500">Items Total: </span>
                                    <span className="font-semibold text-gray-800">
                                        ₹{product.items_total ?? 0}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Service Charge: </span>
                                    <span className="font-semibold text-gray-800">
                                        ₹{product.service_charge ?? 0}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-600 font-medium">Total Hamper Price: </span>
                                    <span className="text-lg font-bold text-[#007575]">
                                        ₹{product.total_price ?? 0}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <Tag color={product.in_stock ? "green" : "red"} className="m-0">
                            {product.in_stock ? "In Stock" : "Out of Stock"}
                        </Tag>
                    </div>

                    <div className="flex flex-col gap-2 text-sm text-gray-600 mt-3">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900">Category:</span>
                            <span>{matchedCategory?.name || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-900">Highlight Badges:</span>
                            {matchedBadges.length > 0 ? (
                                matchedBadges.map((badge) => (
                                    <Tag key={badge.id} color="cyan" className="m-0 flex items-center gap-1">
                                        {badge.image_url && (
                                            <img
                                                src={badge.image_url}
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
                <Col xs={24} md={10}>
                    <h3 className="text-base font-semibold text-gray-800 mb-2 border-b pb-2">
                        Short Description
                    </h3>
                    <p className="text-gray-700 text-sm whitespace-pre-line">
                        {product.short_description || "No short description provided."}
                    </p>
                </Col>

                <Col xs={24} md={14}>
                    <h3 className="text-base font-semibold text-gray-800 mb-2 border-b pb-2">
                        Included Items ({includedItems.length})
                    </h3>
                    {includedItems.length > 0 ? (
                        <ul className="space-y-2 text-sm text-gray-700 list-none pl-0 max-h-64 overflow-y-auto pr-1">
                            {includedItems.map((item) => {
                                const effectivePrice = getEffectiveItemPrice(item);
                                const hasOffer =
                                    item.offer_price != null && item.offer_price < item.price;

                                return (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <img
                                                src={item.images?.[0] || DEFAULT_PRODUCT_PLACEHOLDER}
                                                alt={item.name}
                                                className="w-10 h-10 rounded object-cover border flex-shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <div className="font-semibold text-gray-800 truncate">
                                                    {item.name}
                                                </div>
                                                {item.description && (
                                                    <div className="text-xs text-gray-500 line-clamp-1">
                                                        {item.description}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-baseline gap-1.5 flex-shrink-0">
                                            <span className="text-sm font-semibold text-[#007575]">
                                                ₹{effectivePrice}
                                            </span>
                                            {hasOffer && (
                                                <span className="text-xs text-gray-400 line-through">
                                                    ₹{item.price}
                                                </span>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic text-sm">No included items listed.</p>
                    )}
                </Col>
            </Row>

            <Divider />

            {/* Hamper Images Gallery */}
            {product.images && product.images.length > 0 && (
                <div>
                    <h3 className="text-base font-semibold text-gray-800 mb-3">
                        Hamper Images
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        <Image.PreviewGroup>
                            {product.images.map((img: string, idx: number) => (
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
    const [selectedProduct, setSelectedProduct] = useState<Hamper | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Stock Status Modal State
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [statusToUpdate, setStatusToUpdate] = useState<{ id: string; inStock: boolean } | null>(null);
    const [statusLoading, setStatusLoading] = useState(false);

    const navigate = useNavigate();

    // Data State
    const [products, setProducts] = useState<Hamper[]>([]);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [badges, setBadges] = useState<HighlightBadge[]>([]);
    const [itemsList, setItemsList] = useState<Item[]>([]);

    // Filters & Pagination State
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 20,
        total: 0,
    });

    const [filters, setFilters] = useState({
        search: "",
        category: null as string | null,
        highlightBadge: null as string | null,
        inStock: null as boolean | null,
    });

    const [searchTerm, setSearchTerm] = useState("");
    const filtersRef = useRef(filters);
    filtersRef.current = filters;
    // const SERVICE_ENDPOINT = import.meta.env.VITE_SERVICE;
    // const CATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_ENDPOINT;
    // const SUBCATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_SUBCATEGORY;

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm !== filtersRef.current.search) {
                handleFilterChange("search", searchTerm);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const fetchProducts = async (
        page = 1,
        pageSize = 20,
        currentFilters = filtersRef.current
    ) => {
        setLoading(true);
        try {
            // const res = await GET(SERVICE_ENDPOINT, { page, pageSize, ...currentFilters });
            const res = await getHampers({
                page,
                pageSize,
                search: currentFilters.search || "",
                categoryId: currentFilters.category || "",
                badgeId: currentFilters.highlightBadge || "",
                inStock: currentFilters.inStock,
            });

            setProducts(res.data);
            setPagination({
                current: page,
                pageSize,
                total: res.total,
            });
        } catch (error: unknown) {
            console.error("Failed to fetch hampers", error);
            const errMsg = error instanceof Error ? error.message : "Failed to load hampers";
            message.error(errMsg);
        } finally {
            setLoading(false);
        }
    };

    const fetchMasterData = async () => {
        try {
            // const catRes = await GET(CATEGORY_ENDPOINT, { pageSize: 100 });
            // const badgeRes = await GET(SUBCATEGORY_ENDPOINT);
            const [catData, badgeData, allItemsData] = await Promise.all([
                getCategories(),
                getHighlightBadges(),
                getAllItems(),
            ]);
            setCategories(catData);
            setBadges(badgeData);
            setItemsList(allItemsData);
        } catch (error: unknown) {
            console.error("Failed to fetch hamper reference data", error);
            const errMsg =
                error instanceof Error ? error.message : "Failed to load categories, badges, or items";
            message.error(errMsg);
        }
    };

    useEffect(() => {
        fetchProducts(1, 20);
        fetchMasterData();
    }, []);

    const handleFilterChange = (
        key: "search" | "category" | "highlightBadge" | "inStock",
        value: string | boolean | null | undefined
    ) => {
        const newFilters = { ...filtersRef.current, [key]: value ?? null };
        filtersRef.current = newFilters;
        setFilters(newFilters);
        fetchProducts(1, pagination.pageSize, newFilters);
    };

    const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const handleView = (record: Hamper) => {
        setSelectedProduct(record);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedProduct(null);
    };

    const openStatusModal = (record: Hamper) => {
        setStatusToUpdate({ id: record.id, inStock: record.in_stock });
        setIsStatusModalOpen(true);
    };

    const handleUpdateStatus = async () => {
        if (!statusToUpdate) return;
        setStatusLoading(true);
        try {
            // await PATCH(`${SERVICE_ENDPOINT}/${statusToUpdate.id}/status`, { status: statusToUpdate.inStock });
            await updateHamperStock(statusToUpdate.id, statusToUpdate.inStock);
            message.success("Stock status updated successfully");
            setIsStatusModalOpen(false);
            fetchProducts(pagination.current, pagination.pageSize);
        } catch (error: unknown) {
            console.error("Failed to update stock status", error);
            const errMsg =
                error instanceof Error ? error.message : "Failed to update stock status";
            message.error(errMsg);
        } finally {
            setStatusLoading(false);
        }
    };

    const handleEdit = (record: Hamper) => {
        navigate(`/form/${record.id}`);
    };

    const handleDelete = async (id: string) => {
        try {
            setLoading(true);
            // await DELETE(`${SERVICE_ENDPOINT}/${id}`);
            await deleteHamper(id);
            message.success("Hamper deleted successfully");
            const nextPage =
                products.length === 1 && pagination.current > 1
                    ? pagination.current - 1
                    : pagination.current;
            fetchProducts(nextPage, pagination.pageSize);
        } catch (error: unknown) {
            console.error("Failed to delete hamper", error);
            const errMsg = error instanceof Error ? error.message : "Failed to delete hamper";
            message.error(errMsg);
        } finally {
            setLoading(false);
        }
    };

    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const badgeMap = new Map(badges.map((b) => [b.id, b]));

    const columns = [
        {
            title: "Hamper",
            dataIndex: "name",
            key: "name",
            render: (text: string, record: Hamper) => (
                <div className="flex items-center gap-3">
                    <img
                        src={record.images?.[0] || DEFAULT_PRODUCT_PLACEHOLDER}
                        alt={text}
                        className="w-10 h-10 rounded object-cover border"
                    />
                    <span className="font-semibold text-gray-800">{text}</span>
                </div>
            ),
        },
        {
            title: "Category",
            dataIndex: "category_id",
            key: "category_id",
            render: (categoryId: string | null | undefined) =>
                (categoryId && categoryMap.get(categoryId)?.name) || "N/A",
        },
        {
            title: "Highlight Badges",
            key: "highlight_badge_ids",
            render: (_: unknown, record: Hamper) => {
                const matched = (record.highlight_badge_ids || [])
                    .map((id) => badgeMap.get(id))
                    .filter((b): b is HighlightBadge => Boolean(b));

                return matched.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                        {matched.map((badge) => (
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
            title: "Price",
            key: "price",
            render: (_: unknown, record: Hamper) => (
                <div>
                    <div className="font-bold text-[#007575]">
                        ₹{record.total_price ?? 0}
                    </div>
                    <div className="text-xs text-gray-500">
                        Items: ₹{record.items_total ?? 0} + Service: ₹{record.service_charge ?? 0}
                    </div>
                </div>
            ),
        },
        {
            title: "Stock Status",
            dataIndex: "in_stock",
            key: "in_stock",
            render: (inStock: boolean, record: Hamper) => (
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
            render: (_: unknown, record: Hamper) => (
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
                        title="Are you sure to delete this hamper?"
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
            <PageHeader title="Hampers" backButton={true}>
                <Input
                    placeholder="Search hampers..."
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
                    defaultPageSize: 20,
                    pageSizeOptions: ["20", "30", "50"],
                    showSizeChanger: true,
                    onChange: (page, newPageSize) => {
                        if (newPageSize !== pagination.pageSize) {
                            fetchProducts(1, newPageSize);
                        } else {
                            fetchProducts(page, newPageSize);
                        }
                    },
                }}
            />

            <Modal
                title="Hamper Details"
                open={isModalOpen}
                onCancel={handleCloseModal}
                footer={null}
                width={800}
                centered
            >
                <ProductDetails
                    product={selectedProduct}
                    categories={categories}
                    badges={badges}
                    itemsList={itemsList}
                />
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
                    <p className="text-gray-600">Toggle the switch to update hamper availability.</p>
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
