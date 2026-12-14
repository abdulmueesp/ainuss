import { Descriptions, Divider, Form, Image, Tag } from "antd";
import type { UploadFile } from "antd";
import { useEffect, useState } from "react";
import type { Category, HighlightBadge, Item } from "../../../types/database";

const DEFAULT_ITEM_PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='10'>No Img</text></svg>";

interface StepFourSummaryProps {
  categories: Category[];
  badges: HighlightBadge[];
  itemsList: Item[];
}

const getEffectivePrice = (item: Item): number =>
  item.offer_price != null && item.offer_price < item.price
    ? Number(item.offer_price)
    : Number(item.price ?? 0);

const StepFourSummary = ({
  categories,
  badges,
  itemsList,
}: StepFourSummaryProps) => {
  const form = Form.useFormInstance();

  const productTitle = Form.useWatch("productTitle", form);
  const categoryId = Form.useWatch("category", form);
  const highlightBadgeIds = Form.useWatch("highlightBadges", form);
  const inStock = Form.useWatch("inStock", form);
  const serviceCharge = Form.useWatch("serviceCharge", form);
  const shortDescription = Form.useWatch("shortDescription", form);
  const itemIds = Form.useWatch("item_ids", form);
  const productImages = Form.useWatch("productImages", form);

  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    const fileList: UploadFile[] = Array.isArray(productImages)
      ? productImages.slice(0, 4)
      : [];
    const createdObjectUrls: string[] = [];

    const urls = fileList
      .map((file) => {
        if (file.originFileObj) {
          const objectUrl = URL.createObjectURL(file.originFileObj);
          createdObjectUrls.push(objectUrl);
          return objectUrl;
        }
        return file.url || (typeof file.response === "string" ? file.response : "");
      })
      .filter(Boolean);

    setPreviewUrls(urls);

    return () => {
      createdObjectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [productImages]);

  const resolvedCategory = categories.find((c) => c.id === categoryId);
  const resolvedBadges = (Array.isArray(highlightBadgeIds) ? highlightBadgeIds : [])
    .map((id: string) => badges.find((b) => b.id === id))
    .filter((b): b is HighlightBadge => Boolean(b));

  const itemMap = new Map(itemsList.map((it) => [it.id, it]));
  const selectedItems = (Array.isArray(itemIds) ? itemIds : [])
    .map((id: string) => itemMap.get(id))
    .filter((it): it is Item => Boolean(it));

  const itemsTotal = selectedItems.reduce(
    (sum, item) => sum + getEffectivePrice(item),
    0
  );
  const numericServiceCharge = Number(serviceCharge || 0);
  const totalPrice = itemsTotal + numericServiceCharge;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-1">
          Hamper Review & Summary
        </h3>
        <p className="text-gray-500 text-sm m-0">
          Review all hamper details, selected items, images, and final pricing before submitting.
        </p>
      </div>

      <Descriptions bordered column={{ xs: 1, sm: 2 }} size="small">
        <Descriptions.Item label="Hamper Name">
          <span className="font-semibold text-gray-900">
            {productTitle || "N/A"}
          </span>
        </Descriptions.Item>

        <Descriptions.Item label="Category">
          {resolvedCategory?.name || "N/A"}
        </Descriptions.Item>

        <Descriptions.Item label="Stock Status">
          <Tag color={inStock ?? true ? "green" : "red"} className="m-0">
            {inStock ?? true ? "In Stock" : "Out of Stock"}
          </Tag>
        </Descriptions.Item>

        <Descriptions.Item label="Highlight Badges">
          {resolvedBadges.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {resolvedBadges.map((badge) => (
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
              ))}
            </div>
          ) : (
            <span className="text-gray-400">None</span>
          )}
        </Descriptions.Item>

        <Descriptions.Item label="Short Description" span={2}>
          <span className="whitespace-pre-line text-gray-700">
            {shortDescription || "N/A"}
          </span>
        </Descriptions.Item>
      </Descriptions>

      {/* Hamper Images Preview */}
      <div>
        <h4 className="text-base font-semibold text-gray-800 mb-3">
          Hamper Images ({previewUrls.length})
        </h4>
        {previewUrls.length > 0 ? (
          <Image.PreviewGroup>
            <div className="flex gap-3 flex-wrap">
              {previewUrls.map((url, idx) => (
                <Image
                  key={idx}
                  width={96}
                  height={96}
                  src={url}
                  className="rounded-lg object-cover border"
                />
              ))}
            </div>
          </Image.PreviewGroup>
        ) : (
          <p className="text-sm text-gray-400 italic m-0">
            No hamper images selected.
          </p>
        )}
      </div>

      <Divider className="my-2" />

      {/* Selected Items List */}
      <div>
        <h4 className="text-base font-semibold text-gray-800 mb-3">
          Selected Items ({selectedItems.length})
        </h4>
        {selectedItems.length > 0 ? (
          <div className="space-y-2">
            {selectedItems.map((item) => {
              const effectivePrice = getEffectivePrice(item);
              const hasOffer =
                item.offer_price != null && item.offer_price < item.price;

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.images?.[0] || DEFAULT_ITEM_PLACEHOLDER}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover border flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-gray-800 text-sm truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-gray-500 line-clamp-1">
                        {item.description || "No description"}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-bold text-[#007575] text-sm">
                      ₹{effectivePrice}
                    </div>
                    {hasOffer && (
                      <div className="text-xs text-gray-400 line-through">
                        ₹{item.price}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic m-0">No items selected.</p>
        )}
      </div>

      {/* Price Calculation Breakdown */}
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
        <h4 className="text-base font-semibold text-gray-800 mb-2">
          Price Calculation Breakdown
        </h4>
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Selected Items Subtotal ({selectedItems.length} items)</span>
          <span className="font-semibold text-gray-800">₹{itemsTotal}</span>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Service Charge</span>
          <span className="font-semibold text-gray-800">₹{numericServiceCharge}</span>
        </div>
        <Divider className="my-2" />
        <div className="flex items-center justify-between text-base">
          <span className="font-bold text-gray-900">Total Hamper Price</span>
          <span className="text-xl font-bold text-[#007575]">₹{totalPrice}</span>
        </div>
      </div>
    </div>
  );
};

export default StepFourSummary;
