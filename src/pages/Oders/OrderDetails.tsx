import {
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Empty,
  Image,
  Row,
  Select,
  Skeleton,
  Tag,
  message,
} from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";
import { MdContentCopy } from "react-icons/md";
import WelcomeBanner from "../../components/welcomebanner";
import { getOrderById, updateOrderStatus } from "../../utils/supabaseDb";
import type { Order } from "../../types/database";
import {
  DEFAULT_ORDER_PLACEHOLDER,
  ORDER_STATUS_OPTIONS,
  formatDateTime,
  formatINR,
  getItemTitle,
  getOrderStatusColor,
  getPaymentStatusColor,
  normalizeOrderStatus,
  parseOrderItems,
} from "./orderHelpers";

const OrderDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      setLoading(true);
      try {
        const data = await getOrderById(id);
        setOrder(data);
      } catch (error: unknown) {
        console.error("Failed to fetch order details", error);
        const errMsg =
          error instanceof Error ? error.message : "Failed to load order details";
        message.error(errMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      message.success(`${label} copied`);
    } catch (error) {
      console.error(`Failed to copy ${label}`, error);
      message.error(`Failed to copy ${label}`);
    }
  };

  const handleStatusChange = async (nextStatus: string) => {
    if (!order) return;
    const previousStatus = order.order_status;

    setOrder({ ...order, order_status: nextStatus });
    setStatusUpdating(true);
    try {
      await updateOrderStatus(order.id, nextStatus);
      message.success(`Order status updated to ${nextStatus}`);
    } catch (error: unknown) {
      console.error("Failed to update order status", error);
      setOrder({ ...order, order_status: previousStatus });
      const errMsg =
        error instanceof Error ? error.message : "Failed to update order status";
      message.error(errMsg);
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return (
      <>
        <WelcomeBanner />
        <Card className="rounded-xl">
          <Skeleton active paragraph={{ rows: 10 }} />
        </Card>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <WelcomeBanner />
        <Card className="rounded-xl">
          <Empty description="Order not found">
            <Button type="primary" onClick={() => navigate("/oders")}>
              Back to Orders
            </Button>
          </Empty>
        </Card>
      </>
    );
  }

  const orderedItems = parseOrderItems(order.items);
  const currentStatus = normalizeOrderStatus(order.order_status);
  const hasLocationUrl =
    typeof order.location_link === "string" &&
    order.location_link.trim().toLowerCase().startsWith("http");

  const structuredAddressParts = [
    order.house_no ? `House/Flat: ${order.house_no}` : null,
    order.landmark ? `Landmark: ${order.landmark}` : null,
    order.town_city ? `Town/City: ${order.town_city}` : null,
    order.postal_name ? `Post Office: ${order.postal_name}` : null,
    order.district ? `District: ${order.district}` : null,
    order.pincode ? `Pincode: ${order.pincode}` : null,
  ].filter(Boolean);

  return (
    <>
      <WelcomeBanner />

      <div className="space-y-4 pb-6">
        {/* Back Button + Header Bar Card */}
        <div>
          <Button
            icon={<IoArrowBack />}
            onClick={() => navigate("/oders")}
            className="mb-3 flex items-center gap-1"
          >
            Back to Orders
          </Button>

          <Card className="rounded-xl shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl font-bold text-gray-900 m-0 font-mono">
                    {order.order_ref || order.id}
                  </h1>
                  <Tag
                    color={getPaymentStatusColor(order.payment_status)}
                    className="m-0 uppercase font-semibold"
                  >
                    Payment: {order.payment_status || "pending"}
                  </Tag>
                  <Tag
                    color={getOrderStatusColor(currentStatus)}
                    className="m-0 uppercase font-semibold"
                  >
                    {currentStatus}
                  </Tag>
                </div>
                <div className="text-xs text-gray-500">
                  Placed on {formatDateTime(order.created_at)}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-gray-600 uppercase">
                  Order Status:
                </span>
                <Select
                  value={currentStatus}
                  options={ORDER_STATUS_OPTIONS}
                  loading={statusUpdating}
                  disabled={statusUpdating}
                  onChange={handleStatusChange}
                  style={{ width: 160 }}
                />
              </div>
            </div>
          </Card>
        </div>

        <Row gutter={[16, 16]}>
          {/* Customer / Sender Details Card */}
          <Col xs={24} lg={10}>
            <Card title="Customer / Sender Details" className="rounded-xl shadow-sm h-full">
              <Descriptions bordered column={1} size="small">
                <Descriptions.Item label="Customer Email">
                  <span className="font-medium break-all">
                    {order.customer_email || "N/A"}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="Sender Name">
                  {order.sender_name || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Relationship">
                  {order.relationship ? (
                    <Tag color="purple" className="m-0">
                      {order.relationship}
                    </Tag>
                  ) : (
                    "N/A"
                  )}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>

          {/* Receiver & Delivery Address Card */}
          <Col xs={24} lg={14}>
            <Card title="Receiver & Delivery Address" className="rounded-xl shadow-sm h-full">
              <Descriptions bordered column={{ xs: 1, sm: 2 }} size="small">
                <Descriptions.Item label="Receiver Name">
                  <span className="font-semibold text-gray-900">
                    {order.receiver_name || "N/A"}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="Receiver Phone">
                  {order.receiver_phone || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Expected Delivery">
                  {order.expected_delivery || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Contact Numbers">
                  <div className="space-y-0.5">
                    <div>Phone 1: {order.phone1 || "N/A"}</div>
                    {order.phone2 && <div>Phone 2: {order.phone2}</div>}
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Delivery Address" span={2}>
                  <div className="space-y-1.5">
                    {order.formatted_address && (
                      <div className="whitespace-pre-line font-medium text-gray-800">
                        {order.formatted_address}
                      </div>
                    )}
                    {structuredAddressParts.length > 0 && (
                      <div className="text-xs text-gray-600 flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
                        {structuredAddressParts.map((part, idx) => (
                          <span key={idx}>{part}</span>
                        ))}
                      </div>
                    )}
                    {!order.formatted_address && structuredAddressParts.length === 0 && (
                      <span className="text-gray-400">N/A</span>
                    )}
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Location Link" span={2}>
                  {order.location_link ? (
                    hasLocationUrl ? (
                      <a
                        href={order.location_link.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline break-all"
                      >
                        {order.location_link.trim()}
                      </a>
                    ) : (
                      <span className="text-gray-700 break-all">{order.location_link}</span>
                    )
                  ) : (
                    "N/A"
                  )}
                </Descriptions.Item>
              </Descriptions>

              {order.gift_note && (
                <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="text-xs font-bold text-amber-800 uppercase mb-1">
                    Gift Note
                  </div>
                  <div className="text-sm text-gray-800 whitespace-pre-line">
                    {order.gift_note}
                  </div>
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {/* Ordered Items Card */}
        <Card
          title={`Ordered Items (${orderedItems.length})`}
          className="rounded-xl shadow-sm"
        >
          {orderedItems.length > 0 ? (
            <div className="space-y-3">
              {orderedItems.map((item, idx) => {
                const title = getItemTitle(item);
                const quantity = Number(item.quantity ?? 1);
                const price = Number(item.price ?? 0);
                const isCustomHamper = item.type === "custom_hamper";
                const customItems = Array.isArray(item.customItems) ? item.customItems : [];

                return (
                  <div
                    key={item.id || idx}
                    className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <Image
                          width={64}
                          height={64}
                          src={item.image || DEFAULT_ORDER_PLACEHOLDER}
                          alt={title}
                          className="rounded-lg object-cover border flex-shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-900 text-base">
                              {title}
                            </span>
                            {item.type && (
                              <Tag
                                color={isCustomHamper ? "purple" : "default"}
                                className="m-0 text-xs"
                              >
                                {item.type.replace(/_/g, " ")}
                              </Tag>
                            )}
                          </div>
                          <div className="text-xs text-gray-600">
                            Quantity: <span className="font-semibold">{quantity}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-base font-bold text-[#007575] sm:text-right">
                        {formatINR(price)}
                      </div>
                    </div>

                    {isCustomHamper && customItems.length > 0 && (
                      <div className="pl-2 sm:pl-6 border-l-2 border-[#35D18B]/50 space-y-2">
                        <div className="text-xs font-semibold text-gray-600 uppercase">
                          Custom Hamper Items ({customItems.length})
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {customItems.map((subItem, subIdx) => (
                            <div
                              key={subItem.id || subIdx}
                              className="flex items-center justify-between gap-2.5 p-2.5 rounded-lg bg-white border border-gray-200"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <Image
                                  width={44}
                                  height={44}
                                  src={subItem.image || DEFAULT_ORDER_PLACEHOLDER}
                                  alt={getItemTitle(subItem)}
                                  className="rounded object-cover border flex-shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-gray-800 truncate">
                                    {getItemTitle(subItem)}
                                  </div>
                                  <div className="text-[11px] text-gray-500">
                                    Qty: {Number(subItem.quantity ?? 1)}
                                  </div>
                                </div>
                              </div>
                              <span className="text-xs font-bold text-[#007575] flex-shrink-0">
                                {formatINR(subItem.price)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <Empty description="No items recorded for this order" />
          )}
        </Card>

        {/* Price Breakdown & Payment Info Card */}
        <Card title="Price Breakdown & Payment Info" className="rounded-xl shadow-sm">
          <Row gutter={[24, 16]}>
            <Col xs={24} md={10}>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-sm h-full">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800">
                    {formatINR(order.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Service Charge</span>
                  <span className="font-semibold text-gray-800">
                    {formatINR(order.service_charge)}
                  </span>
                </div>
                <Divider className="my-2" />
                <div className="flex justify-between items-center text-base">
                  <span className="font-bold text-gray-900">Total Amount</span>
                  <span className="font-bold text-xl text-[#007575]">
                    {formatINR(order.total_amount)}
                  </span>
                </div>
              </div>
            </Col>

            <Col xs={24} md={14}>
              <Descriptions bordered column={1} size="small">
                <Descriptions.Item label="Payment Method">
                  <span className="uppercase font-medium">
                    {order.payment_method || "N/A"}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="Payment Status">
                  <Tag
                    color={getPaymentStatusColor(order.payment_status)}
                    className="m-0 uppercase font-medium"
                  >
                    {order.payment_status || "pending"}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Razorpay Order ID">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs break-all">
                      {order.razorpay_order_id || "N/A"}
                    </span>
                    {order.razorpay_order_id && (
                      <Button
                        type="text"
                        size="small"
                        icon={<MdContentCopy size={13} />}
                        onClick={() =>
                          handleCopy(order.razorpay_order_id!, "Razorpay Order ID")
                        }
                      />
                    )}
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Razorpay Payment ID">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs break-all">
                      {order.razorpay_payment_id || "N/A"}
                    </span>
                    {order.razorpay_payment_id && (
                      <Button
                        type="text"
                        size="small"
                        icon={<MdContentCopy size={13} />}
                        onClick={() =>
                          handleCopy(order.razorpay_payment_id!, "Razorpay Payment ID")
                        }
                      />
                    )}
                  </div>
                </Descriptions.Item>
              </Descriptions>
            </Col>
          </Row>
        </Card>
      </div>
    </>
  );
};

export default OrderDetails;
