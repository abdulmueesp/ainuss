import {
  Button,
  Card,
  Empty,
  Input,
  Pagination,
  Select,
  Skeleton,
  Table,
  Tag,
  Tooltip,
  message,
} from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { FaEye } from "react-icons/fa";
import { MdContentCopy } from "react-icons/md";
// import { GET, PATCH } from "../../components/api";
import { getOrders, updateOrderStatus } from "../../utils/supabaseDb";
import type { Order } from "../../types/database";
import {
  DEFAULT_ORDER_PLACEHOLDER,
  ORDER_STATUS_FILTER_OPTIONS,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_FILTER_OPTIONS,
  formatINR,
  getItemTitle,
  getPaymentStatusColor,
  normalizeOrderStatus,
  parseOrderItems,
} from "./orderHelpers";

const Oders = () => {
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [tableLoading, setTableLoading] = useState(false);
  const [updatingIds, setUpdatingIds] = useState<Record<string, boolean>>({});

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  // const ORDERS_ENDPOINT = import.meta.env.VITE_ORDERS_ENDPOINT;

  const fetchOrders = async (
    currentPage = page,
    currentPageSize = pageSize,
    fromDate = startDate,
    toDate = endDate,
    paymentStatus = paymentStatusFilter,
    orderStatus = orderStatusFilter
  ) => {
    setTableLoading(true);
    try {
      // const res = await GET(ORDERS_ENDPOINT, { page: currentPage, pageSize: currentPageSize, startDate: fromDate, endDate: toDate, paymentStatus, orderStatus });
      const res = await getOrders({
        page: currentPage,
        pageSize: currentPageSize,
        startDate: fromDate,
        endDate: toDate,
        paymentStatus,
        orderStatus,
      });
      setOrderData(res.data);
      setTotal(res.total);
    } catch (error: unknown) {
      console.error("Failed to fetch orders", error);
      const errMsg = error instanceof Error ? error.message : "Failed to fetch orders";
      message.error(errMsg);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(page, pageSize, startDate, endDate, paymentStatusFilter, orderStatusFilter);
  }, [page, pageSize, startDate, endDate, paymentStatusFilter, orderStatusFilter]);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      message.success(`${label} copied`);
    } catch (error) {
      console.error(`Failed to copy ${label}`, error);
      message.error(`Failed to copy ${label}`);
    }
  };

  const handleOrderStatusChange = async (order: Order, nextStatus: string) => {
    const previousStatus = order.order_status;

    setOrderData((prev) =>
      prev.map((item) =>
        item.id === order.id ? { ...item, order_status: nextStatus } : item
      )
    );
    setUpdatingIds((prev) => ({ ...prev, [order.id]: true }));

    try {
      // await PATCH(`${ORDERS_ENDPOINT}/${order.id}`, { order_status: nextStatus });
      await updateOrderStatus(order.id, nextStatus);
      message.success(`Order status updated to ${nextStatus}`);
    } catch (error: unknown) {
      console.error("Failed to update order status", error);
      setOrderData((prev) =>
        prev.map((item) =>
          item.id === order.id ? { ...item, order_status: previousStatus } : item
        )
      );
      const errMsg =
        error instanceof Error ? error.message : "Failed to update order status";
      message.error(errMsg);
    } finally {
      setUpdatingIds((prev) => {
        const next = { ...prev };
        delete next[order.id];
        return next;
      });
    }
  };

  const columns = [
    {
      title: <span className="font-semi">Order ID</span>,
      dataIndex: "order_ref",
      key: "order_ref",
      width: 170,
      render: (orderRef: string | null | undefined, record: Order) => {
        const displayId = orderRef || record.id;
        return (
          <div className="flex items-center gap-1">
            <Tag color="blue" className="font-mono font-semibold m-0">
              {displayId}
            </Tag>
            <Tooltip title="Copy Order ID">
              <Button
                type="text"
                size="small"
                icon={<MdContentCopy size={12} className="text-gray-400 hover:text-gray-700" />}
                onClick={() => handleCopy(displayId, "Order ID")}
              />
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: <span className="font-semi">Customer Email</span>,
      dataIndex: "customer_email",
      key: "customer_email",
      width: 220,
      render: (email: string | null | undefined) => (
        <span className="text-sm font-medium text-gray-800 break-all">
          {email || "N/A"}
        </span>
      ),
    },
    {
      title: <span className="font-semi">Items Summary</span>,
      key: "items",
      width: 220,
      render: (_: unknown, record: Order) => {
        const items = parseOrderItems(record.items);
        const firstItem = items[0];
        if (!firstItem) {
          return <span className="text-xs text-gray-400">No items</span>;
        }
        return (
          <div className="flex items-center gap-2.5">
            <img
              src={firstItem.image || DEFAULT_ORDER_PLACEHOLDER}
              alt={getItemTitle(firstItem)}
              className="w-9 h-9 rounded-lg object-cover border flex-shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-gray-800 truncate">
                {getItemTitle(firstItem)}
              </div>
              <div className="text-xs text-gray-500">
                {items.length} {items.length === 1 ? "item" : "items"}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      title: <span className="font-semi">Total Amount</span>,
      dataIndex: "total_amount",
      key: "total_amount",
      width: 140,
      render: (totalAmount: number | null | undefined) => (
        <span className="font-bold text-[#007575] text-sm">
          {formatINR(totalAmount)}
        </span>
      ),
    },
    {
      title: <span className="font-semi">Payment Status</span>,
      dataIndex: "payment_status",
      key: "payment_status",
      width: 140,
      render: (paymentStatus: string | null | undefined) => (
        <Tag
          color={getPaymentStatusColor(paymentStatus)}
          className="m-0 uppercase font-medium text-[11px]"
        >
          {paymentStatus || "pending"}
        </Tag>
      ),
    },
    {
      title: <span className="font-semi">Order Status</span>,
      key: "order_status",
      width: 155,
      render: (_: unknown, record: Order) => {
        const currentStatus = normalizeOrderStatus(record.order_status);
        const isUpdating = Boolean(updatingIds[record.id]);
        return (
          <Select
            size="small"
            value={currentStatus}
            options={ORDER_STATUS_OPTIONS}
            loading={isUpdating}
            disabled={isUpdating}
            onChange={(val) => handleOrderStatusChange(record, val)}
            style={{ width: 130 }}
          />
        );
      },
    },
    {
      title: <span className="font-semi">Action</span>,
      key: "actions",
      width: 130,
      render: (_: unknown, record: Order) => (
        <Button
          type="default"
          size="small"
          icon={<FaEye size={13} />}
          onClick={() => navigate(`/orders/${record.id}`)}
          className="flex items-center gap-1"
        >
          View Details
        </Button>
      ),
    },
  ];

  return (
    <>
      <WelcomeBanner />
      <PageHeader title="Orders" backButton={true}>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            aria-label="From Date"
            prefix={<span className="text-xs text-gray-400 mr-1">From:</span>}
            value={startDate}
            max={endDate || undefined}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="w-44"
          />
          <Input
            type="date"
            aria-label="To Date"
            prefix={<span className="text-xs text-gray-400 mr-1">To:</span>}
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="w-44"
          />
          {(startDate || endDate) && (
            <Button
              size="middle"
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setPage(1);
              }}
            >
              Clear
            </Button>
          )}
        </div>
        <Select
          style={{ width: 155 }}
          options={PAYMENT_STATUS_FILTER_OPTIONS}
          value={paymentStatusFilter}
          onChange={(val) => {
            setPaymentStatusFilter(val || "all");
            setPage(1);
          }}
        />
        <Select
          style={{ width: 165 }}
          options={ORDER_STATUS_FILTER_OPTIONS}
          value={orderStatusFilter}
          onChange={(val) => {
            setOrderStatusFilter(val || "all");
            setPage(1);
          }}
        />
      </PageHeader>

      {tableLoading && orderData.length === 0 ? (
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <Skeleton active paragraph={{ rows: 6 }} />
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block">
            <Table
              columns={columns}
              dataSource={orderData}
              loading={tableLoading}
              scroll={{ x: 1050 }}
              locale={{
                emptyText: <Empty description="No orders match your filters" />,
              }}
              pagination={{
                current: page,
                pageSize: pageSize,
                total: total,
                defaultPageSize: 20,
                pageSizeOptions: ["20", "50", "100"],
                showSizeChanger: true,
                showTotal: (tot, range) => `${range[0]}-${range[1]} of ${tot} orders`,
                onChange: (newPage, newPageSize) => {
                  if (newPageSize !== pageSize) {
                    setPage(1);
                    setPageSize(newPageSize);
                  } else {
                    setPage(newPage);
                  }
                },
              }}
              rowKey="id"
            />
          </div>

          {/* Mobile Responsive Cards */}
          <div className="md:hidden space-y-3">
            {orderData.length === 0 ? (
              <div className="bg-white p-8 rounded-xl border border-gray-200">
                <Empty description="No orders match your filters" />
              </div>
            ) : (
              orderData.map((order) => {
                const items = parseOrderItems(order.items);
                const firstItem = items[0];
                const currentStatus = normalizeOrderStatus(order.order_status);
                const isUpdating = Boolean(updatingIds[order.id]);

                return (
                  <Card key={order.id} size="small" className="rounded-xl shadow-sm">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Tag color="blue" className="font-mono font-semibold m-0 text-xs">
                        {order.order_ref || order.id}
                      </Tag>
                      <Tag
                        color={getPaymentStatusColor(order.payment_status)}
                        className="m-0 uppercase text-[11px]"
                      >
                        {order.payment_status || "pending"}
                      </Tag>
                    </div>

                    <div className="text-xs space-y-1 mb-3">
                      <div className="text-gray-800 font-medium break-all">
                        {order.customer_email || "N/A"}
                      </div>
                      <div className="text-gray-600">
                        {items.length} {items.length === 1 ? "item" : "items"}
                        {firstItem ? ` — ${getItemTitle(firstItem)}` : ""}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-2.5 gap-2">
                      <div className="text-sm font-bold text-[#007575]">
                        {formatINR(order.total_amount)}
                      </div>

                      <div className="flex items-center gap-2">
                        <Select
                          size="small"
                          value={currentStatus}
                          options={ORDER_STATUS_OPTIONS}
                          loading={isUpdating}
                          disabled={isUpdating}
                          onChange={(val) => handleOrderStatusChange(order, val)}
                          style={{ width: 112 }}
                        />
                        <Button
                          size="small"
                          icon={<FaEye size={12} />}
                          onClick={() => navigate(`/orders/${order.id}`)}
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}

            {total > 0 && (
              <div className="flex justify-center pt-2 pb-4">
                <Pagination
                  current={page}
                  pageSize={pageSize}
                  total={total}
                  defaultPageSize={20}
                  pageSizeOptions={["20", "50", "100"]}
                  showSizeChanger={true}
                  size="small"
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
            )}
          </div>
        </>
      )}
    </>
  );
};

export default Oders;
