import { Button, Input, Switch, Table, Tag, Tooltip, message } from "antd";
import { useEffect, useState } from "react";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
import { IoIosSearch } from "react-icons/io";
import { MdContentCopy } from "react-icons/md";
// import { GET, PATCH } from "../../components/api";
import { getProfiles, updateProfileBlockStatus } from "../../utils/supabaseDb";
import type { Profile } from "../../types/database";

const formatShortUuid = (id: string): string => {
  if (!id || id.length <= 14) return id;
  return `${id.slice(0, 8)}...${id.slice(-4)}`;
};

const Users = () => {
  const [userData, setUserData] = useState<Profile[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [tableLoading, setTableLoading] = useState(false);
  const [updatingIds, setUpdatingIds] = useState<Record<string, boolean>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  // const USERS_ENDPOINT = import.meta.env.VITE_USERS_ENDPOINT;

  const fetchUsers = async (
    currentPage = page,
    currentPageSize = pageSize,
    search = debouncedSearch
  ) => {
    setTableLoading(true);
    try {
      // const res = await GET(USERS_ENDPOINT, { page: currentPage, pageSize: currentPageSize, search });
      const res = await getProfiles({
        page: currentPage,
        pageSize: currentPageSize,
        search,
      });
      setUserData(res.data);
      setTotal(res.total);
    } catch (error: unknown) {
      console.error("Failed to fetch users", error);
      const errMsg = error instanceof Error ? error.message : "Failed to fetch users";
      message.error(errMsg);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    if (searchTerm === "") {
      setDebouncedSearch("");
      setPage(1);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  useEffect(() => {
    fetchUsers(page, pageSize, debouncedSearch);
  }, [page, pageSize, debouncedSearch]);

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      message.success("User ID copied to clipboard");
    } catch (error) {
      console.error("Failed to copy User ID", error);
      message.error("Failed to copy User ID");
    }
  };

  const handleToggleBlock = async (user: Profile, nextValue: boolean) => {
    const previousValue = user.is_blocked;

    // Optimistic UI update
    setUserData((prev) =>
      prev.map((item) =>
        item.id === user.id ? { ...item, is_blocked: nextValue } : item
      )
    );
    setUpdatingIds((prev) => ({ ...prev, [user.id]: true }));

    try {
      // await PATCH(`${USERS_ENDPOINT}/${user.id}`, { is_blocked: nextValue });
      await updateProfileBlockStatus(user.id, nextValue);
      message.success(
        nextValue
          ? `${user.email || "User"} has been blocked`
          : `${user.email || "User"} is now active`
      );
    } catch (error: unknown) {
      console.error("Failed to update user status", error);
      // Revert UI state on failure
      setUserData((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, is_blocked: previousValue } : item
        )
      );
      const errMsg =
        error instanceof Error ? error.message : "Failed to update user status";
      message.error(errMsg);
    } finally {
      setUpdatingIds((prev) => {
        const next = { ...prev };
        delete next[user.id];
        return next;
      });
    }
  };

  const columns = [
    {
      title: <span className="font-semi">User ID</span>,
      dataIndex: "id",
      key: "id",
      width: 240,
      render: (id: string) => (
        <div className="flex items-center gap-1.5">
          <Tooltip title={id}>
            <Tag color="blue" className="font-mono m-0">
              {formatShortUuid(id)}
            </Tag>
          </Tooltip>
          <Tooltip title="Copy User ID">
            <Button
              type="text"
              size="small"
              icon={<MdContentCopy size={14} className="text-gray-500 hover:text-gray-800" />}
              onClick={() => handleCopyId(id)}
            />
          </Tooltip>
        </div>
      ),
    },
    {
      title: <span className="font-semi">Email</span>,
      dataIndex: "email",
      key: "email",
      render: (email: string) => (
        <span className="font-local2 font-semibold text-gray-900">
          {email || "N/A"}
        </span>
      ),
    },
    {
      title: <span className="font-semi">Status</span>,
      dataIndex: "is_blocked",
      key: "is_blocked",
      width: 220,
      render: (isBlocked: boolean, record: Profile) => {
        const isUpdating = Boolean(updatingIds[record.id]);
        return (
          <div className="flex items-center gap-3">
            <Switch
              checked={Boolean(isBlocked)}
              loading={isUpdating}
              disabled={isUpdating}
              onChange={(checked) => handleToggleBlock(record, checked)}
              style={{
                backgroundColor: isBlocked ? "#ef4444" : "#35D18B",
              }}
            />
            <Tag color={isBlocked ? "red" : "green"} className="m-0 font-medium">
              {isBlocked ? "Blocked" : "Active"}
            </Tag>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <WelcomeBanner />
      <PageHeader title="Users" backButton={true}>
        <Input
          placeholder="Search by Email"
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
          current: page,
          pageSize: pageSize,
          total: total,
          defaultPageSize: 20,
          pageSizeOptions: ["20", "50", "100"],
          showSizeChanger: true,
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
    </>
  );
};

export default Users;
