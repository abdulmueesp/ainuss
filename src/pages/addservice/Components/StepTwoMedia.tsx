import { Form, Upload, Row, Col, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
// import { uploadImage } from "../../../components/api";

const StepTwoMedia = () => {
  // const uploadEndpoint = import.meta.env.VITE_UPLOAD;

  const handleBeforeUpload = (file: File) => {
    const maxSize = 2; // 2MB per hamper image
    if (file.size / 1024 / 1024 > maxSize) {
      message.error(`${file.name} must be smaller than ${maxSize}MB!`);
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  return (
    <Row gutter={24}>
      <Col span={24}>
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Hamper Images</h3>
          <p className="text-gray-500">
            Select up to 4 images to showcase your hamper. Images are uploaded when you submit on the final step.
          </p>
        </div>
      </Col>

      <Col span={24}>
        <Form.Item
          name="productImages"
          label="Hamper Images"
          valuePropName="fileList"
          extra="Max size: 2MB per image. Up to 4 images."
          getValueFromEvent={(e) => {
            if (Array.isArray(e)) return e.slice(0, 4);
            return e?.fileList?.slice(0, 4);
          }}
        >
          <Upload
            listType="picture-card"
            multiple
            maxCount={4}
            beforeUpload={handleBeforeUpload}
            showUploadList={{ showPreviewIcon: true }}
            accept="image/*"
          >
            <div className="flex flex-col items-center justify-center">
              <PlusOutlined />
              <div className="mt-2 text-xs">Add Images</div>
            </div>
          </Upload>
        </Form.Item>
      </Col>
    </Row>
  );
};

export default StepTwoMedia;
