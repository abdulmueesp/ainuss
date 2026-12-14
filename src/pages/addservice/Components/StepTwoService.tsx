import {
  Button,
  Col,
  Descriptions,
  Empty,
  Form,
  Image,
  Input,
  Modal,
  Pagination,
  Row,
  Select,
  Spin,
  Tag,
  message,
} from "antd";
import { useEffect, useState } from "react";
import { IoIosSearch } from "react-icons/io";
// import { GET } from "../../../components/api";
import { getCategories, getItems } from "../../../utils/supabaseDb";
import type { Category, Item } from "../../../types/database";

const DEFAULT_ITEM_PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='10'>No Img</text></svg>";

interface StepTwoServiceProps {
  itemsList?: Item[];
}

const ItemIdsAnchor = (_props: { value?: string[] }) => null;

const getEffectivePrice = (item: Item): number =>
  item.offer_price != null && item.offer_price < item.price
    ? Number(item.offer_price)
    : Number(item.price ?? 0);

const StepTwoService = ({ itemsList: propItems }: StepTwoServiceProps) => {
  const form = Form.useFormInstance();
  const watchedItemIds = Form.useWatch("item_ids", form);
  const selectedIds: string[] = Array.isArray(watchedItemIds) ? watchedItemIds : [];

  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);

  const [selectedItemsMap, setSelectedItemsMap] = useState<Record<string, Item>>({});
  const [detailItem, setDetailItem] = useState<Item | null>(null);
  // const ITEMS_ENDPOINT = import.meta.env.VITE_ITEMS_ENDPOINT;

  // Fetch categories for filter dropdown & detail modal category label
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const catData = await getCategories();
        setCategories(catData);
      } catch (error: unknown) {
        console.error("Failed to fetch categories", error);
        const errMsg = error instanceof Error ? error.message : "Failed to load categories";
        message.error(errMsg);
      }
    };
    fetchCategories();
  }, []);

  // Seed cache map from parent-loaded items (supports edit mode & cross-page subtotal)
  useEffect(() => {
    if (propItems && propItems.length > 0) {
      setSelectedItemsMap((prev) => {
        const next = { ...prev };
        propItems.forEach((it) => {
          next[it.id] = it;
        });
        return next;
      });
    }
  }, [propItems]);

  // 500ms debounce on searchTerm (immediate reset when cleared)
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

  // Server-side paginated items fetch
  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        // const res = await GET(ITEMS_ENDPOINT, { page, pageSize, search: debouncedSearch, categoryId: selectedCategory });
        const res = await getItems({
          page,
          pageSize,
          search: debouncedSearch,
          categoryId: selectedCategory || "",
        });
        setItems(res.data);
        setTotal(res.total);

        setSelectedItemsMap((prev) => {
          const next = { ...prev };
          res.data.forEach((it) => {
            next[it.id] = it;
          });
          return next;
        });
      } catch (error: unknown) {
        console.error("Failed to fetch items", error);
        const errMsg = error instanceof Error ? error.message : "Failed to load items";
        message.error(errMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [page, pageSize, debouncedSearch, selectedCategory]);

  const toggleItem = (item: Item) => {
    const exists = selectedIds.includes(item.id);
    const nextIds = exists
      ? selectedIds.filter((id) => id !== item.id)
      : [...selectedIds, item.id];

    setSelectedItemsMap((prev) => ({ ...prev, [item.id]: item }));
    form.setFieldValue("item_ids", nextIds);
    form.validateFields(["item_ids"]).catch(() => {});
  };

  const selectedItems = selectedIds
    .map((id) => selectedItemsMap[id])
    .filter((it): it is Item => Boolean(it));

  const selectedSubtotal = selectedItems.reduce(
    (sum, item) => sum + getEffectivePrice(item),
    0
  );

  const isDetailItemSelected = detailItem ? selectedIds.includes(detailItem.id) : false;

  return (
    <Row gutter={16}>
      <Col span={24}>
        <h3 className="text-lg font-semibold mb-1 text-gray-700">
          Select Items <span className="text-red-500">*</span>
        </h3>
        <p className="text-gray-500 mb-4">
          Browse items, click a card to view full details and photos, or toggle the checkbox to include items in your hamper (at least 1 required).
        </p>
      </Col>

      {/* Bound Form Field for item_ids validation */}
      <Col span={24}>
        <Form.Item
          name="item_ids"
          className="mb-2"
          rules={[
            {
              required: true,
              type: "array",
              min: 1,
              message: "Please select at least 1 item",
            },
          ]}
        >
          <ItemIdsAnchor />
        </Form.Item>
      </Col>

      {/* Top Filter Bar */}
      <Col span={24}>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              allowClear
              placeholder="Search items..."
              prefix={<IoIosSearch className="text-gray-400" />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64"
            />
            <Select
              allowClear
              placeholder="Category"
              style={{ width: 180 }}
              options={categories.map((c) => ({ label: c.name, value: c.id }))}
              value={selectedCategory}
              onChange={(val) => {
                setSelectedCategory(val);
                setPage(1);
              }}
            />
          </div>
          <span className="text-xs text-gray-500">
            Showing {items.length} of {total} items
          </span>
        </div>
      </Col>

      {/* Cards Grid */}
      <Col span={24}>
        {loading ? (
          <div className="flex justify-center py-14">
            <Spin size="large" />
          </div>
        ) : items.length === 0 ? (
          <Empty description="No items found" className="py-12" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              const hasOffer =
                item.offer_price != null && item.offer_price < item.price;

              return (
                <div
                  key={item.id}
                  onClick={() => setDetailItem(item)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-3 ${
                    isSelected
                      ? "border-[#35D18B] bg-[#35D18B]/10 shadow-sm"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex gap-3 items-start">
                    <img
                      src={item.images?.[0] || DEFAULT_ITEM_PLACEHOLDER}
                      alt={item.name}
                      className="w-20 h-20 rounded-lg object-cover border flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-800 m-0 truncate">
                        {item.name}
                      </h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1 mb-2">
                        {item.description || "No description"}
                      </p>
                      <div className="flex items-baseline gap-2">
                        {hasOffer ? (
                          <>
                            <span className="text-sm font-bold text-[#007575]">
                              ₹{item.offer_price}
                            </span>
                            <span className="text-xs text-gray-400 line-through">
                              ₹{item.price}
                            </span>
                          </>
                        ) : (
                          <span className="text-sm font-bold text-gray-800">
                            ₹{item.price}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div
                    className="pt-2.5 border-t border-gray-100 flex items-center justify-between"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[11px] text-gray-400">
                      Click card for details
                    </span>
                    <Button
                      size="small"
                      type={isSelected ? "primary" : "default"}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleItem(item);
                      }}
                      style={
                        isSelected
                          ? {
                              backgroundColor: "#35D18B",
                              borderColor: "#35D18B",
                              color: "white",
                            }
                          : undefined
                      }
                    >
                      {isSelected ? "✓ Selected" : "Select"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Col>

      {/* Server-side Pagination */}
      <Col span={24}>
        <div className="mt-5 flex justify-end">
          <Pagination
            current={page}
            pageSize={pageSize}
            total={total}
            defaultPageSize={20}
            pageSizeOptions={["20", "50", "100"]}
            showSizeChanger={true}
            onChange={(newPage, newPageSize) => {
              if (newPageSize !== pageSize) {
                setPage(1);
                setPageSize(newPageSize);
              } else {
                setPage(newPage);
              }
            }}
          />
        </div>
      </Col>

      {/* Live Sticky Selection Footer */}
      <Col span={24}>
        <div className="sticky bottom-0 z-10 mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="text-sm text-gray-700">
            Selected Items:{" "}
            <span className="font-bold text-gray-900">{selectedIds.length}</span>
          </div>
          <div className="text-sm text-gray-700">
            Selected Items Subtotal:{" "}
            <span className="text-base font-bold text-[#007575]">
              ₹{selectedSubtotal}
            </span>
          </div>
        </div>
      </Col>

      {/* Item Details & Photos Modal */}
      <Modal
        title={detailItem?.name || "Item Details"}
        open={Boolean(detailItem)}
        onCancel={() => setDetailItem(null)}
        width={650}
        centered
        footer={[
          <Button key="close" onClick={() => setDetailItem(null)}>
            Close
          </Button>,
          detailItem && (
            <Button
              key="toggle"
              type="primary"
              danger={isDetailItemSelected}
              style={
                !isDetailItemSelected
                  ? {
                      backgroundColor: "#35D18B",
                      borderColor: "#35D18B",
                      color: "white",
                    }
                  : undefined
              }
              onClick={() => {
                toggleItem(detailItem);
                setDetailItem(null);
              }}
            >
              {isDetailItemSelected ? "Remove from Hamper" : "Select Item"}
            </Button>
          ),
        ]}
      >
        {detailItem && (
          <div className="space-y-4 py-2">
            {/* Photos Gallery (up to 3 photos) */}
            <div>
              <div className="text-sm font-semibold text-gray-700 mb-2">
                Item Photos
              </div>
              {detailItem.images && detailItem.images.length > 0 ? (
                <Image.PreviewGroup>
                  <div className="flex gap-3 flex-wrap">
                    {detailItem.images.slice(0, 3).map((img, idx) => (
                      <Image
                        key={idx}
                        width={110}
                        height={110}
                        src={img}
                        className="rounded-lg object-cover border"
                      />
                    ))}
                  </div>
                </Image.PreviewGroup>
              ) : (
                <Image
                  width={110}
                  height={110}
                  src={DEFAULT_ITEM_PLACEHOLDER}
                  className="rounded-lg object-cover border"
                />
              )}
            </div>

            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Item Name">
                <span className="font-semibold text-gray-900">{detailItem.name}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Category">
                {categories.find((c) => c.id === detailItem.category_id)?.name || "N/A"}
              </Descriptions.Item>
              <Descriptions.Item label="Stock Status">
                <Tag color={(detailItem.in_stock ?? true) ? "green" : "red"} className="m-0">
                  {(detailItem.in_stock ?? true) ? "In Stock" : "Out of Stock"}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Price Breakdown">
                {detailItem.offer_price != null && detailItem.offer_price < detailItem.price ? (
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-[#007575]">
                      ₹{detailItem.offer_price}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      ₹{detailItem.price}
                    </span>
                    <Tag color="green" className="m-0 text-xs">
                      Offer Applied
                    </Tag>
                  </div>
                ) : (
                  <span className="font-bold text-gray-800">₹{detailItem.price}</span>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Description">
                <span className="whitespace-pre-line">
                  {detailItem.description || "No description provided."}
                </span>
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </Row>
  );
};

export default StepTwoService;
