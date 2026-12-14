import { Form, Input, InputNumber, Select, Row, Col, Switch, Divider, message } from "antd";
import { useEffect, useState } from "react";
// import { GET } from "../../../components/api";
import {
  getCategories,
  getHighlightBadges,
} from "../../../utils/supabaseDb";
import type { Category, HighlightBadge } from "../../../types/database";

const { TextArea } = Input;

interface StepOneBasicProps {
  categories?: Category[];
  badges?: HighlightBadge[];
}

const StepOneBasic = ({ categories: propCategories, badges: propBadges }: StepOneBasicProps) => {
  const form = Form.useFormInstance();
  const inStock = Form.useWatch("inStock", form);
  const [categories, setCategories] = useState<Category[]>(propCategories || []);
  const [badges, setBadges] = useState<HighlightBadge[]>(propBadges || []);
  // const CATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_ENDPOINT;
  // const SUBCATEGORY_ENDPOINT = import.meta.env.VITE_CATEGORY_SUBCATEGORY;
  // const TOWN_ENDPOINT = import.meta.env.VITE_TOWN_ENDPOINT;

  useEffect(() => {
    if (propCategories !== undefined) {
      setCategories(propCategories);
    } else {
      const fetchCategories = async () => {
        try {
          // const res = await GET(CATEGORY_ENDPOINT, { pageSize: 30 });
          const data = await getCategories();
          setCategories(data);
        } catch (error: unknown) {
          console.error("Failed to fetch categories", error);
          const errMsg = error instanceof Error ? error.message : "Failed to fetch categories";
          message.error(errMsg);
        }
      };
      fetchCategories();
    }

    if (propBadges !== undefined) {
      setBadges(propBadges);
    } else {
      const fetchBadges = async () => {
        try {
          // const res = await GET(SUBCATEGORY_ENDPOINT, { pageSize: 100 });
          const data = await getHighlightBadges();
          setBadges(data);
        } catch (error: unknown) {
          console.error("Failed to fetch highlight badges", error);
          const errMsg =
            error instanceof Error ? error.message : "Failed to fetch highlight badges";
          message.error(errMsg);
        }
      };
      fetchBadges();
    }
  }, [propCategories, propBadges]);

  const categoryOptions = categories.map((cat) => ({
    label: cat.name,
    value: cat.id,
  }));

  const badgeOptions = badges.map((badge) => ({
    label: badge.name,
    value: badge.id,
    image_url: badge.image_url,
  }));

  return (
    <Row gutter={16}>
      <Col span={24}>
        <h3 className="text-lg font-semibold mb-4 text-gray-700">Basic Hamper Details</h3>
      </Col>

      <Col md={12} xs={24}>
        <Form.Item
          name="productTitle"
          label="Hamper Name"
          rules={[{ required: true, message: "Please enter hamper name" }]}
        >
          <Input size="large" placeholder="Enter hamper name" />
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
            filterOption={(input, option) =>
              String(option?.label ?? "").toLowerCase().includes(input.toLowerCase())
            }
            optionRender={(option) => (
              <div className="flex items-center gap-2">
                {option.data.image_url && (
                  <img
                    src={option.data.image_url}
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

      <Col span={24}>
        <Form.Item
          name="serviceCharge"
          label="Service Charge"
          rules={[{ required: true, message: "Please enter service charge" }]}
        >
          <InputNumber
            size="large"
            min={0}
            prefix="₹"
            placeholder="Enter service charge"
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
          <TextArea rows={3} placeholder="Write a short description for this hamper" />
        </Form.Item>
      </Col>
    </Row>
  );
};

export default StepOneBasic;
