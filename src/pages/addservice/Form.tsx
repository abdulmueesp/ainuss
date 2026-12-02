import { Card, Steps, Form, Button, message } from "antd";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import StepOneBasic from "./Components/StepOneBasic";
import StepTwoService from "./Components/StepTwoService";
import StepTwoMedia from "./Components/StepTwoMedia";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
// import { GET, POST, PATCH } from "../../components/api";
import {
  getServiceById,
  createService,
  updateService,
  getItems,
  type BoxChecklistItem,
} from "../../utils/localStorageDb";
// import dayjs from "dayjs";

const CreateService = ({ categories, subcategories }: any) => {
  const { id } = useParams();
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  // const SERVICE_ENDPOINT = import.meta.env.VITE_SERVICE;

  useEffect(() => {
    if (id) {
      const fetchService = async () => {
        try {
          // const res = await GET(`${SERVICE_ENDPOINT}/${id}`);
          const res = getServiceById(id);
          if (res) {
            // Map data to form fields
            const formattedData = {
              ...res,
              productTitle: res.productTitle || res.serviceName,
              category: res.category?.id || res.category,
              highlightBadges:
                res.highlightBadges?.map((b: any) =>
                  typeof b === "string" ? b : b.id
                ) || [],
              serviceCharge: res.serviceCharge ?? res.sellingPrice,
              shortDescription: res.shortDescription || "",
              inStock: typeof res.inStock === "boolean" ? res.inStock : !!res.status,
              whatsInsideBox:
                res.whatsInsideBox && res.whatsInsideBox.length > 0
                  ? res.whatsInsideBox
                  : [{ itemId: undefined, label: "", checked: true }],
              productImages:
                res.productImages?.map((img: string, index: number) => ({
                  uid: `${index}`,
                  name: `product-image-${index + 1}`,
                  status: "done",
                  url: img,
                  response: img,
                })) || [],
              // subcategory: res.subcategory?.id || res.subcategory,
              // town: res.town?.id || res.town,
              // openingTime: res.openingTime ? dayjs(res.openingTime, "HH:mm") : null,
              // closingTime: res.closingTime ? dayjs(res.closingTime, "HH:mm") : null,
              // logo: res.logo ? [{ uid: "-1", name: "logo", status: "done", url: res.logo, response: res.logo }] : [],
              // galleryImages: res.galleryImages?.map((img: string, index: number) => ({
              //   uid: `${index}`,
              //   name: `image-${index}`,
              //   status: "done",
              //   url: img,
              //   response: img,
              // })) || [],
            };
            form.setFieldsValue(formattedData);
          }
        } catch (error) {
          console.error("Failed to fetch product details:", error);
          message.error("Failed to load product details");
        }
      };
      fetchService();
    }
  }, [id, form]);

  const steps = [
    { title: "Product Details" },
    { title: "What's Inside the Box" },
    { title: "Product Images" },
  ];

  const stepFieldMap: Record<number, string[]> = {
    0: ["productTitle", "category", "serviceCharge", "shortDescription"],
    1: [],
    2: [],
  };

  const next = async () => {
    try {
      if (current === 1) {
        const boxItems = form.getFieldValue("whatsInsideBox") || [];
        const boxFields: Array<string | (string | number)[]> = [
          ["whatsInsideBox"],
          ...boxItems.map((_: any, idx: number) => ["whatsInsideBox", idx, "itemId"]),
        ];
        await form.validateFields(boxFields);
      } else {
        const fields = stepFieldMap[current] || [];
        if (fields.length > 0) {
          await form.validateFields(fields);
        }
      }
      setCurrent((prev) => prev + 1);
    } catch (error) {
      console.log("Validation Failed:", error);
    }
  };

  const prev = () => setCurrent((prev) => prev - 1);

  const onFinish = async (values: any) => {
    // Helper to replace undefined with null recursively
    const sanitizeData = (data: any): any => {
      if (Array.isArray(data)) {
        return data.map(item => sanitizeData(item));
      } else if (data !== null && typeof data === 'object' && !('format' in data)) { // Check for dayjs object
        const newObj: any = {};
        for (const key in data) {
          newObj[key] = sanitizeData(data[key]);
        }
        return newObj;
      }
      return data === undefined ? null : data;
    };

    const rawImages = Array.isArray(values.productImages)
      ? values.productImages
        .map((f: any) => f.response || f.url)
        .filter(Boolean)
        .slice(0, 4)
      : [];

    const availableItems = getItems({ page: 1, pageSize: 1000 }).data || [];
    const itemMap = new Map(availableItems.map((it) => [it.id, it]));

    const cleanedBoxItems = Array.isArray(values.whatsInsideBox)
      ? values.whatsInsideBox
          .map((item: any): BoxChecklistItem | null => {
            const matched = item?.itemId ? itemMap.get(item.itemId) : undefined;
            if (matched) {
              return {
                itemId: matched.id,
                label: matched.name,
                price: Number(matched.price ?? 0),
                image: matched.images?.[0] || "",
                checked: item.checked ?? true,
              };
            }
            if (item && typeof item.label === "string" && item.label.trim() !== "") {
              return {
                itemId: item.itemId,
                label: item.label.trim(),
                price: item.price,
                image: item.image,
                checked: item.checked ?? true,
              };
            }
            return null;
          })
          .filter((entry: BoxChecklistItem | null): entry is BoxChecklistItem => entry !== null)
      : [];

    if (cleanedBoxItems.length < 1) {
      message.error("At least 1 item in What's Inside the Box is required");
      setCurrent(1);
      return;
    }

    const inStockValue = values.inStock !== undefined ? !!values.inStock : true;

    const formattedValues = {
      ...sanitizeData(values),
      productTitle: String(values.productTitle || "").trim(),
      serviceName: String(values.productTitle || "").trim(),
      highlightBadges: Array.isArray(values.highlightBadges) ? values.highlightBadges : [],
      serviceCharge: Number(values.serviceCharge ?? 0),
      shortDescription: values.shortDescription ? String(values.shortDescription).trim() : "",
      whatsInsideBox: cleanedBoxItems,
      productImages: rawImages,
      inStock: inStockValue,
      status: inStockValue,
      verified: true,
      is24Hour: false,
      // is24Hour: !!values.is24Hour, // Ensure boolean (true/false) not null
      // status: !!values.status,
      // verified: !!values.verified,
      // latitude: values.latitude || null,
      // longitude: values.longitude || null,
      // openingTime: values.openingTime ? values.openingTime.format("HH:mm") : null,
      // closingTime: values.closingTime ? values.closingTime.format("HH:mm") : null,
      // logo: values.logo?.[0]?.response || null,
      // galleryImages: values.galleryImages?.map((f: any) => f.response) || [],
    };

    setLoading(true);
    try {
      if (id) {
        // await PATCH(`${SERVICE_ENDPOINT}/${id}`, formattedValues);
        updateService(id, formattedValues);
        message.success("Product updated successfully");
      } else {
        // await POST(SERVICE_ENDPOINT, formattedValues);
        createService(formattedValues);
        message.success("Product created successfully");
      }
      navigate("/services");
    } catch (error: any) {
      console.error(`Failed to ${id ? "update" : "create"} product:`, error);
      if (error?.message) {
        message.warning(error.message);
      } else {
        message.error(`Failed to ${id ? "update" : "create"} product`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <WelcomeBanner />
      <PageHeader title={id ? "Edit Product" : "Create Product"} backButton={true} />
      <Card>
        <Steps current={current} items={steps} className="mb-6" />

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          initialValues={{
            inStock: true,
            whatsInsideBox: [{ itemId: undefined, label: "", checked: true }],
          }}
        >
          <div style={{ display: current === 0 ? 'block' : 'none' }}>
            <StepOneBasic
              categories={categories}
              subcategories={subcategories}
            />
          </div>

          <div style={{ display: current === 1 ? 'block' : 'none' }}>
            <StepTwoService />
          </div>

          <div style={{ display: current === 2 ? 'block' : 'none' }}>
            <StepTwoMedia />
          </div>

          <div className="flex justify-end gap-2 mt-8 border-t pt-4">
            {current > 0 && <Button onClick={prev}>Back</Button>}

            {current < steps.length - 1 && (
              <Button
                type="primary"
                onClick={next}
                style={{ backgroundColor: "#35D18B", borderColor: "#35D18B", color: "white" }}
              >
                Next
              </Button>
            )}

            {current === steps.length - 1 && (
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                style={{ backgroundColor: "#35D18B", borderColor: "#35D18B", color: "white" }}
              >
                {id ? "Update Product" : "Submit Product"}
              </Button>
            )}
          </div>
        </Form>
      </Card>
    </>
  );
};

export default CreateService;
