import { useState } from 'react';
import './App.css';
import Viewer from './components/Viewer';
import Product from './components/Product';

const App = () => {

    const [modelUrl, setModelUrl] = useState("");

    return (
        <div className="app">

            <h1>3D Product Studio</h1>
            <p className="subtitle">
                Upload, preview and customize your 3D products
            </p>

            <div className="card">
                <Product onUploadSuccess={setModelUrl} />
            </div>

            <div className="card">
                <h2>3D Model Preview</h2>
                <Viewer modelUrl={modelUrl} />
            </div>

            <p className="footer">
                3D Product Viewer | Powered by Three.js
            </p>

        </div>
    );
};

export default App;