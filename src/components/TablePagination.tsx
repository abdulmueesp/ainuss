import { Pagination } from "antd";

interface TablePaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  label: string;
  pageSizeOptions?: number[];
  onChange: (page: number, pageSize: number) => void;
}

const TablePagination = ({
  page,
  pageSize,
  totalCount,
  label,
  pageSizeOptions = [20, 50, 100],
  onChange,
}: TablePaginationProps) => {
  const start = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalCount);
  const rangeText =
    totalCount === 0
      ? `0 of 0 ${label}`
      : `${start}–${end} of ${totalCount} ${label}`;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-end gap-3 sm:gap-4 px-1">
      <div className="text-sm text-gray-600 font-medium">{rangeText}</div>
      <Pagination
        current={page}
        pageSize={pageSize}
        total={totalCount}
        pageSizeOptions={pageSizeOptions.map(String)}
        showSizeChanger={pageSizeOptions.length > 0}
        onChange={(newPage, newPageSize) => {
          if (newPageSize !== pageSize) {
            onChange(1, newPageSize);
          } else {
            onChange(newPage, newPageSize);
          }
        }}
      />
    </div>
  );
};

export default TablePagination;
