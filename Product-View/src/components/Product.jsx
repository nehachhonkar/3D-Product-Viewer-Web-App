import { useState, useRef } from 'react';
import axios from 'axios';

const Product = ({ onUploadSuccess }) => {

  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modelUrl, setModelUrl] = useState("");

  const fileRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!model) {
      alert("Please select a 3D model");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("model", model);

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/ProdApi`
        formData
      );

      console.log("Upload Success:", response.data);

      const uploadedUrl = response.data.data.modelUrl;
      
      console.log("Uploaded URL:", uploadedUrl);
      console.log("URL Type:", typeof uploadedUrl);

      const finalUrl = uploadedUrl.replace(/\\/g, "/");

      setModelUrl(finalUrl);

      // Send URL to Viewer
      onUploadSuccess(finalUrl);

      setModel(null);
      fileRef.current.value = "";

    } catch (error) {

      console.log("Upload Error:", error.message);

      alert("Model Upload Failed");

    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2>Upload 3D Model</h2>

      <form onSubmit={handleSubmit}>

        <div className="upload-box">

          <p>Select your GLB/GLTF Model</p>

          <input
            type="file"
            accept=".glb,.gltf"
            ref={fileRef}
            onChange={(e) => setModel(e.target.files[0])}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload Model"}
          </button>

        </div>

      </form>

      {modelUrl && (
        <p className="model-url">
          Uploaded Model URL: {modelUrl}
        </p>
      )}

    </>
  );
};

export default Product;
