import { Form, Upload, Row, Col, message } from "antd";
import { PlusOutlined, LoadingOutlined } from "@ant-design/icons";
import { useState } from "react";
// import { uploadImage } from "../../../components/api";
import { fileToDataUrl } from "../../../utils/localStorageDb";

const StepTwoMedia = () => {
    const [imagesLoading, setImagesLoading] = useState(false);

    // const uploadEndpoint = import.meta.env.VITE_UPLOAD;

    const handleUpload = async ({ file, onSuccess, onError }: any) => {
        const maxSize = 2; // 2MB per product image

        if (file.size / 1024 / 1024 > maxSize) {
            message.error(`${file.name} must be smaller than ${maxSize}MB!`);
            onError("File too large");
            return;
        }

        // const formData = new FormData();
        // formData.append("file", file);

        setImagesLoading(true);

        try {
            // const response = await uploadImage(uploadEndpoint, formData);
            // if (response && response.secure_url) {
            //     onSuccess(response.secure_url);
            //     message.success(`${file.name} uploaded successfully`);
            // } else {
            //     throw new Error("Upload failed, no URL returned");
            // }
            const dataUrl = await fileToDataUrl(file);
            onSuccess(dataUrl);
            message.success(`${file.name} saved locally`);
        } catch (error: any) {
            console.error("Upload error:", error);
            message.error(`${file.name} upload failed.`);
            onError(error);
        } finally {
            setImagesLoading(false);
        }
    };

    return (
        <Row gutter={24}>
            <Col span={24}>
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Product Images</h3>
                    <p className="text-gray-500">Upload one or more images to showcase your product.</p>
                </div>
            </Col>

            <Col span={24}>
                <Form.Item
                    name="productImages"
                    label="Product Images"
                    valuePropName="fileList"
                    extra="Max size: 2MB per image. Up to 4 images."
                    getValueFromEvent={(e) => {
                        if (Array.isArray(e)) return e;
                        return e?.fileList;
                    }}
                >
                    <Upload
                        listType="picture-card"
                        multiple
                        maxCount={4}
                        customRequest={handleUpload}
                        showUploadList={{ showPreviewIcon: true }}
                        accept="image/*"
                    >
                        <div className="flex flex-col items-center justify-center">
                            {imagesLoading ? <LoadingOutlined /> : <PlusOutlined />}
                            <div className="mt-2 text-xs">Add Images</div>
                        </div>
                    </Upload>
                </Form.Item>
            </Col>
        </Row>
    );
};

export default StepTwoMedia;
