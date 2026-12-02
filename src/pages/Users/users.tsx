import { Button, Input, Popconfirm, Table, Tag, message } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { IoIosSearch } from "react-icons/io";
import { MdDeleteOutline } from "react-icons/md";
// import { GET, DELETE } from "../../components/api";
import {
  getUsers,
  deleteUser,
  type UserRecord,
} from "../../utils/localStorageDb";

const Users = () => {
  const [userData, setUserData] = useState<UserRecord[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  // const USERS_ENDPOINT = import.meta.env.VITE_USERS_ENDPOINT;

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    pageSizeOptions: ["5", "10", "20", "50"],
    showSizeChanger: true,
  });

  const fetchUsers = async (page = 1, pageSize = 10, search = "") => {
    setTableLoading(true);
    try {
      // const res = await GET(USERS_ENDPOINT, { page, pageSize, search });
      const res = getUsers({ page, pageSize, search });
      if (res?.data) {
        setUserData(res.data);
        setPagination({
          current: page,
          pageSize: pageSize,
          total: res.total || res.data.length,
          pageSizeOptions: ["5", "10", "20", "50"],
          showSizeChanger: true,
        });
      } else if (Array.isArray(res)) {
        setUserData(res);
        setPagination({
          ...pagination,
          total: res.length,
          pageSizeOptions: ["5", "10", "20", "50"],
          showSizeChanger: true,
        });
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
      message.error("Failed to fetch users");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchUsers(1, pagination.pageSize, searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleTableChange = (newPagination: { current?: number; pageSize?: number }) => {
    fetchUsers(newPagination.current || 1, newPagination.pageSize || 10, searchTerm);
  };

  const handleDelete = async (id: string) => {
    try {
      setTableLoading(true);
      // await DELETE(`${USERS_ENDPOINT}/${id}`);
      deleteUser(id);
      message.success("User deleted successfully");
      fetchUsers(pagination.current, pagination.pageSize, searchTerm);
    } catch (error: unknown) {
      console.error("Failed to delete user", error);
      const errMsg = error instanceof Error ? error.message : "Failed to delete user";
      message.error(errMsg);
    } finally {
      setTableLoading(false);
    }
  };

  const columns = [
    {
      title: <span className="font-semi">User ID</span>,
      dataIndex: "userId",
      key: "userId",
      width: 200,
      render: (userId: string) => (
        <Tag color="blue" className="font-mono m-0">
          {userId}
        </Tag>
      ),
    },
    {
      title: <span className="font-semi">Email</span>,
      dataIndex: "email",
      key: "email",
      render: (email: string) => (
        <span className="font-local2 font-semibold text-gray-900">{email}</span>
      ),
    },
    {
      title: <span className="font-semi">Actions</span>,
      key: "actions",
      width: 120,
      render: (_: unknown, record: UserRecord) => (
        <Popconfirm
          title="Are you sure to delete this user?"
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
      ),
    },
  ];

  return (
    <>
      <WelcomeBanner />
      <PageHeader title="Users" backButton={true}>
        <Input
          placeholder="Search by User ID or Email"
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
        dataSource={userData}
        loading={tableLoading}
        pagination={{
          ...pagination,
          pageSizeOptions: ["5", "10", "20", "50"],
          showSizeChanger: true,
        }}
        onChange={handleTableChange}
        rowKey="id"
      />
    </>
  );
};

export default Users;
