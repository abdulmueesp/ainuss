import { Form, Select, Button, Row, Col, Checkbox } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
// import { GET } from "../../../components/api";
import { getItems, type ItemRecord } from "../../../utils/localStorageDb";

const StepTwoService = () => {
  const form = Form.useFormInstance();
  const watchedBoxItems = Form.useWatch("whatsInsideBox", form) || [];
  const [itemsList, setItemsList] = useState<ItemRecord[]>([]);
  // const ITEMS_ENDPOINT = import.meta.env.VITE_ITEMS_ENDPOINT;

  useEffect(() => {
    const fetchItems = async () => {
      try {
        // const res = await GET(ITEMS_ENDPOINT, { page: 1, pageSize: 1000 });
        const res = getItems({ page: 1, pageSize: 1000 });
        if (res?.data) {
          setItemsList(res.data);
        } else if (Array.isArray(res)) {
          setItemsList(res);
        }
      } catch (error) {
        console.error("Failed to fetch items", error);
      }
    };
    fetchItems();
  }, []);

  const getRowOptions = (rowIndex: number) => {
    const selectedIdsInOtherRows = new Set(
      (Array.isArray(watchedBoxItems) ? watchedBoxItems : [])
        .map((row: { itemId?: string }, idx: number) =>
          idx !== rowIndex ? row?.itemId : undefined
        )
        .filter((id): id is string => Boolean(id))
    );

    return itemsList.map((item) => ({
      label: `${item.name} (₹${item.price ?? 0})`,
      value: item.id,
      name: item.name,
      price: item.price ?? 0,
      image: item.images?.[0] || "",
      disabled: selectedIdsInOtherRows.has(item.id),
    }));
  };

  const handleItemSelect = (rowIndex: number, itemId: string) => {
    const selected = itemsList.find((it) => it.id === itemId);
    if (!selected) return;

    const currentRows = form.getFieldValue("whatsInsideBox") || [];
    const updatedRows = [...currentRows];
    updatedRows[rowIndex] = {
      ...(updatedRows[rowIndex] || {}),
      itemId: selected.id,
      label: selected.name,
      price: selected.price ?? 0,
      image: selected.images?.[0] || "",
      checked: updatedRows[rowIndex]?.checked ?? true,
    };
    form.setFieldValue("whatsInsideBox", updatedRows);
  };

  return (
    <Row gutter={16}>
      <Col span={24}>
        <h3 className="text-lg font-semibold mb-1 text-gray-700">
          What's Inside the Box Checklist <span className="text-red-500">*</span>
        </h3>
        <p className="text-gray-500 mb-4">
          Select items from the Items list (minimum 1 item required, each item can only be selected once).
        </p>
      </Col>

      <Col span={24}>
        <Form.List
          name="whatsInsideBox"
          rules={[
            {
              validator: async (_, items) => {
                const validItems = Array.isArray(items)
                  ? items.filter(
                      (item) =>
                        item &&
                        (Boolean(item.itemId) ||
                          (typeof item.label === "string" &&
                            item.label.trim() !== ""))
                    )
                  : [];
                if (validItems.length < 1) {
                  return Promise.reject(
                    new Error("At least 1 checklist item is required")
                  );
                }
                const selectedIds = validItems
                  .map((item) => item.itemId)
                  .filter(Boolean);
                if (new Set(selectedIds).size !== selectedIds.length) {
                  return Promise.reject(
                    new Error("Each item can only be selected once")
                  );
                }
              },
            },
          ]}
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              {fields.map(({ key, name, ...restField }) => (
                <div
                  key={key}
                  className="flex gap-3 items-center mb-3 border p-3 rounded-md bg-gray-50"
                >
                  <Form.Item
                    {...restField}
                    name={[name, "checked"]}
                    valuePropName="checked"
                    initialValue={true}
                    className="mb-0"
                  >
                    <Checkbox />
                  </Form.Item>

                  <Form.Item
                    {...restField}
                    name={[name, "itemId"]}
                    rules={[
                      {
                        required: true,
                        message: "Please select an item",
                      },
                    ]}
                    className="flex-1 mb-0"
                  >
                    <Select
                      size="large"
                      showSearch
                      placeholder="Select item from Items list"
                      options={getRowOptions(name)}
                      onChange={(val) => handleItemSelect(name, val)}
                      filterOption={(input, option) =>
                        String(option?.label ?? "")
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      optionRender={(option) => (
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {option.data.image && (
                              <img
                                src={option.data.image}
                                alt={String(option.data.name)}
                                className="w-6 h-6 rounded object-cover border"
                              />
                            )}
                            <span className="font-medium">{option.data.name}</span>
                            {option.data.disabled && (
                              <span className="text-xs text-gray-400">
                                (Already selected)
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-semibold text-[#007575]">
                            ₹{option.data.price}
                          </span>
                        </div>
                      )}
                    />
                  </Form.Item>

                  {fields.length > 1 && (
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => remove(name)}
                    />
                  )}
                </div>
              ))}
              <Form.ErrorList errors={errors} />
              <Form.Item className="mt-2">
                <Button
                  type="dashed"
                  onClick={() => add({ itemId: undefined, label: "", checked: true })}
                  block
                  disabled={itemsList.length > 0 && fields.length >= itemsList.length}
                  icon={<PlusOutlined />}
                >
                  Add Checklist Item
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </Col>
    </Row>
  );
};

export default StepTwoService;
