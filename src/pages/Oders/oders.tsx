import { Button, Descriptions, Image, Input, Modal, Popconfirm, Table, Tag, message } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { IoIosSearch } from "react-icons/io";
import { FaEye } from "react-icons/fa";
import { MdDeleteOutline } from "react-icons/md";
// import { GET, DELETE } from "../../components/api";
import {
  getOrders,
  deleteOrder,
  type OrderRecord,
} from "../../utils/localStorageDb";

const DEFAULT_ORDER_PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='10'>No Img</text></svg>";

const Oders = () => {
  const [orderData, setOrderData] = useState<OrderRecord[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // const ORDERS_ENDPOINT = import.meta.env.VITE_ORDERS_ENDPOINT;

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    pageSizeOptions: ["5", "10", "20", "50"],
    showSizeChanger: true,
  });

  const fetchOrders = async (page = 1, pageSize = 10, search = "") => {
    setTableLoading(true);
    try {
      // const res = await GET(ORDERS_ENDPOINT, { page, pageSize, search });
      const res = getOrders({ page, pageSize, search });
      if (res?.data) {
        setOrderData(res.data);
        setPagination({
          current: page,
          pageSize: pageSize,
          total: res.total || res.data.length,
          pageSizeOptions: ["5", "10", "20", "50"],
          showSizeChanger: true,
        });
      } else if (Array.isArray(res)) {
        setOrderData(res);
        setPagination({
          ...pagination,
          total: res.length,
          pageSizeOptions: ["5", "10", "20", "50"],
          showSizeChanger: true,
        });
      }
    } catch (error) {
      console.error("Failed to fetch orders", error);
      message.error("Failed to fetch orders");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchOrders(1, pagination.pageSize, searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleTableChange = (newPagination: { current?: number; pageSize?: number }) => {
    fetchOrders(newPagination.current || 1, newPagination.pageSize || 10, searchTerm);
  };

  const handleView = (record: OrderRecord) => {
    setSelectedOrder(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      setTableLoading(true);
      // await DELETE(`${ORDERS_ENDPOINT}/${id}`);
      deleteOrder(id);
      message.success("Order deleted successfully");
      fetchOrders(pagination.current, pagination.pageSize, searchTerm);
    } catch (error: unknown) {
      console.error("Failed to delete order", error);
      const errMsg = error instanceof Error ? error.message : "Failed to delete order";
      message.error(errMsg);
    } finally {
      setTableLoading(false);
    }
  };

  const columns = [
    {
      title: <span className="font-semi">Images</span>,
      dataIndex: "images",
      key: "images",
      width: 140,
      render: (images: string[]) =>
        images && images.length > 0 ? (
          <Image.PreviewGroup>
            <div className="flex gap-2">
              {images.map((img, idx) => (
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
            src={DEFAULT_ORDER_PLACEHOLDER}
            className="rounded-lg object-cover border"
          />
        ),
    },
    {
      title: <span className="font-semi">Username</span>,
      dataIndex: "username",
      key: "username",
      render: (username: string) => (
        <span className="font-local2 font-medium text-gray-800">{username}</span>
      ),
    },
    {
      title: <span className="font-semi">Name</span>,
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
        <span className="font-local2 font-semibold text-[#007575]">₹{price ?? 0}</span>
      ),
    },
    {
      title: <span className="font-semi">Payment ID</span>,
      dataIndex: "paymentId",
      key: "paymentId",
      render: (paymentId: string) => (
        <Tag color="green" className="font-mono m-0">
          {paymentId}
        </Tag>
      ),
    },
    {
      title: <span className="font-semi">Actions</span>,
      key: "actions",
      width: 140,
      render: (_: unknown, record: OrderRecord) => (
        <div className="flex gap-3">
          <Button
            type="text"
            icon={<FaEye size={18} className="text-gray-500 hover:text-blue-500" />}
            onClick={() => handleView(record)}
          />
          <Popconfirm
            title="Are you sure to delete this order?"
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

  return (
    <>
      <WelcomeBanner />
      <PageHeader title="Orders" backButton={true}>
        <Input
          placeholder="Search by Username, Name or Payment ID"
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
      </PageHeader>

      <Table
        columns={columns}
        dataSource={orderData}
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
        title="Order Details"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedOrder(null);
        }}
        footer={null}
        width={650}
        centered
      >
        {selectedOrder && (
          <div className="space-y-4 py-2">
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Username">{selectedOrder.username}</Descriptions.Item>
              <Descriptions.Item label="Name">{selectedOrder.name}</Descriptions.Item>
              <Descriptions.Item label="Price">
                <span className="font-semibold text-[#007575]">₹{selectedOrder.price}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Payment ID">
                <Tag color="green" className="font-mono m-0">
                  {selectedOrder.paymentId}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Description">
                {selectedOrder.description}
              </Descriptions.Item>
            </Descriptions>

            {selectedOrder.images && selectedOrder.images.length > 0 && (
              <div>
                <div className="font-semibold text-gray-700 mb-2">Images</div>
                <Image.PreviewGroup>
                  <div className="flex gap-3 flex-wrap">
                    {selectedOrder.images.map((img, idx) => (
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

export default Oders;
