import { Form, Input, InputNumber, Select, Row, Col, Switch, Divider } from "antd";
import { useEffect, useState } from "react";
// import { GET } from "../../../components/api";
import {
  getCategories,
  getHighlightBadges,
  type HighlightBadgeRecord,
} from "../../../utils/localStorageDb";

const { TextArea } = Input;

interface StepOneBasicProps {
  categories?: any[];
  subcategories?: any[];
}

const StepOneBasic = ({ categories: propCategories }: StepOneBasicProps) => {
  const form = Form.useFormInstance();
  const inStock = Form.useWatch("inStock", form);
  const [categories, setCategories] = useState<any[]>(propCategories || []);
  const [badges, setBadges] = useState<HighlightBadgeRecord[]>([]);
  // const CATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_ENDPOINT;
  // const SUBCATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_SUBCATEGORY;
  // const TOWN_ENDPOINT = import.meta.env.VITE_TOWN_ENDPOINT;

  useEffect(() => {
    if (!propCategories || propCategories.length === 0) {
      const fetchCategories = async () => {
        try {
          // const res = await GET(CATEGORY_ENDPOINT, { pageSize: 30 });
          const res = getCategories({ pageSize: 100 });
          if (res?.data) {
            setCategories(res.data);
          } else if (Array.isArray(res)) {
            setCategories(res);
          }
        } catch (error) {
          console.error("Failed to fetch categories", error);
        }
      };
      fetchCategories();
    } else {
      setCategories(propCategories);
    }

    const fetchBadges = async () => {
      try {
        // const res = await GET(SUBCATEGORY_ENDPOINT, { pageSize: 100 });
        const res = getHighlightBadges({ pageSize: 100 });
        if (res?.data) {
          setBadges(res.data);
        } else if (Array.isArray(res)) {
          setBadges(res);
        }
      } catch (error) {
        console.error("Failed to fetch highlight badges", error);
      }
    };
    fetchBadges();
  }, [propCategories]);

  const categoryOptions = categories.map((cat) => ({
    label: cat.name,
    value: cat.id,
  }));

  const badgeOptions = badges.map((badge) => ({
    label: badge.name,
    value: badge.id,
    image: badge.image,
  }));

  return (
    <Row gutter={16}>
      <Col span={24}>
        <h3 className="text-lg font-semibold mb-4 text-gray-700">Basic Product Details</h3>
      </Col>

      <Col md={12} xs={24}>
        <Form.Item
          name="productTitle"
          label="Product Title"
          rules={[{ required: true, message: "Please enter product title" }]}
        >
          <Input size="large" placeholder="Enter product title" />
        </Form.Item>
      </Col>

      <Col md={12} xs={24}>
        <Form.Item
          name="category"
          label="Category"
          rules={[{ required: true, message: "Please select a category" }]}
        >
          <Select
            options={categoryOptions}
            size="large"
            placeholder="Select Category"
            showSearch
            filterOption={(input, option) =>
              String(option?.label ?? "").toLowerCase().includes(input.toLowerCase())
            }
          />
        </Form.Item>
      </Col>

      <Col md={12} xs={24}>
        <Form.Item name="highlightBadges" label="Highlight Badges">
          <Select
            mode="multiple"
            size="large"
            placeholder="Select highlight badges"
            allowClear
            options={badgeOptions}
            optionRender={(option) => (
              <div className="flex items-center gap-2">
                {option.data.image && (
                  <img
                    src={option.data.image}
                    alt={String(option.data.label)}
                    className="w-5 h-5 rounded object-cover"
                  />
                )}
                <span>{option.data.label}</span>
              </div>
            )}
          />
        </Form.Item>
      </Col>

      <Col md={12} xs={24}>
        <Form.Item
          name="inStock"
          label="Stock Status"
          valuePropName="checked"
          initialValue={true}
        >
          <div className="flex items-center gap-3 h-[40px]">
            <Switch
              checked={inStock ?? true}
              onChange={(checked) => form.setFieldValue("inStock", checked)}
              checkedChildren="In Stock"
              unCheckedChildren="Out of Stock"
            />
            <span className={`text-sm font-medium ${inStock ?? true ? "text-green-600" : "text-red-500"}`}>
              {inStock ?? true ? "In Stock" : "Out of Stock"}
            </span>
          </div>
        </Form.Item>
      </Col>

      <Col span={24}>
        <Divider />
        <h3 className="text-lg font-semibold mb-4 text-gray-700">Pricing & Description</h3>
      </Col>

      <Col md={12} xs={24}>
        <Form.Item
          name="sellingPrice"
          label="Selling Price"
          rules={[{ required: true, message: "Please enter selling price" }]}
        >
          <InputNumber
            size="large"
            min={0}
            prefix="₹"
            placeholder="Enter selling price"
            className="w-full"
          />
        </Form.Item>
      </Col>

      <Col md={12} xs={24}>
        <Form.Item name="slashedMrp" label="Slashed MRP">
          <InputNumber
            size="large"
            min={0}
            prefix="₹"
            placeholder="Enter slashed MRP (optional)"
            className="w-full"
          />
        </Form.Item>
      </Col>

      <Col span={24}>
        <Form.Item
          name="shortDescription"
          label="Short Description"
          rules={[{ required: true, message: "Please enter short description" }]}
        >
          <TextArea rows={3} placeholder="Write a short description for this product" />
        </Form.Item>
      </Col>
    </Row>
  );
};

export default StepOneBasic;
