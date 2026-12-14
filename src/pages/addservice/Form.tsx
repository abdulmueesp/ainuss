import { Card, Steps, Form, Button, Spin, message } from "antd";
import type { UploadFile } from "antd";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import StepOneBasic from "./Components/StepOneBasic";
import StepTwoService from "./Components/StepTwoService";
import StepTwoMedia from "./Components/StepTwoMedia";
import StepFourSummary from "./Components/StepFourSummary";
import PageHeader from "../../components/pageheader";
import WelcomeBanner from "../../components/welcomebanner";
// import { GET, POST, PATCH } from "../../components/api";
import {
  getCategories,
  getHighlightBadges,
  getAllItems,
  getHamperById,
  createHamper,
  updateHamper,
} from "../../utils/supabaseDb";
import { uploadImageToCloudinary } from "../../utils/cloudinaryUpload";
import type { Category, HighlightBadge, Item } from "../../types/database";

const getEffectivePrice = (item: Item): number =>
  item.offer_price != null && item.offer_price < item.price
    ? Number(item.offer_price)
    : Number(item.price ?? 0);

const CreateService = () => {
  const { id } = useParams();
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [badges, setBadges] = useState<HighlightBadge[]>([]);
  const [itemsList, setItemsList] = useState<Item[]>([]);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  // const SERVICE_ENDPOINT = import.meta.env.VITE_SERVICE;

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        const [catData, badgeData, allItemsData] = await Promise.all([
          getCategories(),
          getHighlightBadges(),
          getAllItems(),
        ]);
        setCategories(catData);
        setBadges(badgeData);
        setItemsList(allItemsData);
      } catch (error: unknown) {
        console.error("Failed to fetch form dependencies:", error);
        const errMsg =
          error instanceof Error ? error.message : "Failed to load categories, badges, or items";
        message.error(errMsg);
      }
    };
    loadMasterData();
  }, []);

  useEffect(() => {
    if (id) {
      const fetchHamper = async () => {
        setInitialLoading(true);
        try {
          // const res = await GET(`${SERVICE_ENDPOINT}/${id}`);
          const res = await getHamperById(id);
          if (res) {
            const existingImages: UploadFile[] = (res.images || [])
              .slice(0, 4)
              .map((img, index) => ({
                uid: `-${index + 1}`,
                name: `hamper-image-${index + 1}`,
                status: "done",
                url: img,
              }));

            form.setFieldsValue({
              productTitle: res.name,
              category: res.category_id ?? undefined,
              highlightBadges: res.highlight_badge_ids ?? [],
              inStock: typeof res.in_stock === "boolean" ? res.in_stock : true,
              serviceCharge: res.service_charge,
              shortDescription: res.short_description || "",
              item_ids: res.item_ids ?? [],
              productImages: existingImages,
            });
          }
        } catch (error: unknown) {
          console.error("Failed to fetch hamper details:", error);
          const errMsg =
            error instanceof Error ? error.message : "Failed to load hamper details";
          message.error(errMsg);
        } finally {
          setInitialLoading(false);
        }
      };
      fetchHamper();
    }
  }, [id, form]);

  const steps = [
    { title: "Hamper Details" },
    { title: "Select Items" },
    { title: "Hamper Images" },
    { title: "Summary" },
  ];

  const stepFieldMap: Record<number, string[]> = {
    0: ["productTitle", "category", "serviceCharge", "shortDescription"],
    1: ["item_ids"],
    2: [],
    3: [],
  };

  const next = async () => {
    try {
      const fields = stepFieldMap[current] || [];
      if (fields.length > 0) {
        await form.validateFields(fields);
      }
      setCurrent((prev) => prev + 1);
    } catch (error) {
      console.log("Validation Failed:", error);
    }
  };

  const prev = () => setCurrent((prev) => prev - 1);

  const onFinish = async (values: any) => {
    const selectedItemIds: string[] = Array.isArray(values.item_ids)
      ? values.item_ids
      : [];

    if (selectedItemIds.length < 1) {
      message.error("Please select at least 1 item");
      setCurrent(1);
      return;
    }

    setLoading(true);
    try {
      const fileList: UploadFile[] = Array.isArray(values.productImages)
        ? values.productImages.slice(0, 4)
        : [];

      const preservedUrls: string[] = fileList
        .filter((f) => !f.originFileObj && typeof f.url === "string")
        .map((f) => f.url as string);

      const newFiles: File[] = fileList
        .map((f) => f.originFileObj as File | undefined)
        .filter((file): file is File => Boolean(file));

      const uploadedUrls =
        newFiles.length > 0
          ? await Promise.all(newFiles.map((file) => uploadImageToCloudinary(file)))
          : [];

      const imageList: string[] = [...preservedUrls, ...uploadedUrls].slice(0, 4);

      const itemMap = new Map(itemsList.map((it) => [it.id, it]));
      const itemsTotal = selectedItemIds.reduce((sum, itemId) => {
        const matched = itemMap.get(itemId);
        return sum + (matched ? getEffectivePrice(matched) : 0);
      }, 0);
      const serviceChargeNum = Number(values.serviceCharge || 0);
      const totalPrice = itemsTotal + serviceChargeNum;

      const payload = {
        name: String(values.productTitle || "").trim(),
        category_id: values.category || null,
        highlight_badge_ids: Array.isArray(values.highlightBadges)
          ? values.highlightBadges
          : [],
        in_stock: values.inStock !== undefined ? !!values.inStock : true,
        service_charge: serviceChargeNum,
        items_total: itemsTotal,
        total_price: totalPrice,
        short_description: values.shortDescription
          ? String(values.shortDescription).trim()
          : "",
        item_ids: selectedItemIds,
        images: imageList,
      };

      if (id) {
        // await PATCH(`${SERVICE_ENDPOINT}/${id}`, payload);
        await updateHamper(id, payload);
        message.success("Hamper updated successfully");
      } else {
        // await POST(SERVICE_ENDPOINT, payload);
        await createHamper(payload);
        message.success("Hamper created successfully");
      }
      navigate("/hampers");
    } catch (error: unknown) {
      console.error(`Failed to ${id ? "update" : "create"} hamper:`, error);
      const errMsg =
        error instanceof Error
          ? error.message
          : `Failed to ${id ? "update" : "create"} hamper`;
      message.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <WelcomeBanner />
      <PageHeader title={id ? "Edit hamper" : "Create hamper"} backButton={true} />
      <Card>
        <Steps current={current} items={steps} className="mb-6" />

        <Spin spinning={initialLoading}>
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            requiredMark={false}
            initialValues={{
              inStock: true,
              item_ids: [],
              productImages: [],
            }}
          >
            <div style={{ display: current === 0 ? "block" : "none" }}>
              <StepOneBasic categories={categories} badges={badges} />
            </div>

            <div style={{ display: current === 1 ? "block" : "none" }}>
              <StepTwoService itemsList={itemsList} />
            </div>

            <div style={{ display: current === 2 ? "block" : "none" }}>
              <StepTwoMedia />
            </div>

            <div style={{ display: current === 3 ? "block" : "none" }}>
              <StepFourSummary
                categories={categories}
                badges={badges}
                itemsList={itemsList}
              />
            </div>

            <div className="flex justify-end gap-2 mt-8 border-t pt-4">
              {current > 0 && <Button onClick={prev}>Back</Button>}

              {current < steps.length - 1 && (
                <Button
                  type="primary"
                  onClick={next}
                  style={{
                    backgroundColor: "#35D18B",
                    borderColor: "#35D18B",
                    color: "white",
                  }}
                >
                  Next
                </Button>
              )}

              {current === steps.length - 1 && (
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  style={{
                    backgroundColor: "#35D18B",
                    borderColor: "#35D18B",
                    color: "white",
                  }}
                >
                  {id ? "Update Hamper" : "Submit Hamper"}
                </Button>
              )}
            </div>
          </Form>
        </Spin>
      </Card>
    </>
  );
};

export default CreateService;
