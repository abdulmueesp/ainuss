import { Form, Input, Button, Row, Col, Checkbox } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";

const StepTwoService = () => {
  return (
    <Row gutter={16}>
      <Col span={24}>
        <h3 className="text-lg font-semibold mb-1 text-gray-700">
          What's Inside the Box Checklist <span className="text-red-500">*</span>
        </h3>
        <p className="text-gray-500 mb-4">
          List all items included inside the product package (minimum 1 item required).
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
                        typeof item.label === "string" &&
                        item.label.trim() !== ""
                    )
                  : [];
                if (validItems.length < 1) {
                  return Promise.reject(
                    new Error("At least 1 checklist item is required")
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
                    name={[name, "label"]}
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: "Please enter box item name",
                      },
                    ]}
                    className="flex-1 mb-0"
                  >
                    <Input size="large" placeholder="e.g., 1x Handmade Ceramic Mug" />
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
                  onClick={() => add({ label: "", checked: true })}
                  block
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
