import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import './App.css';
import Viewer from './components/Viewer';
import Product from './components/Product';

const SETTINGS_URL = `${import.meta.env.VITE_API_URL}/api/settings`;

const App = () => {

    const [modelUrl, setModelUrl] = useState("");
    const [bgColor, setBgColor] = useState("#eeeeee");
    const [wireFrame, setWireFrame] = useState(false);
    const saveTimer = useRef(null);

    // Saved settings load karo
    useEffect(() => {
        axios.get(SETTINGS_URL)
            .then(res => {
                const latest = res.data.data?.[0];
                if (latest) {
                    setBgColor(latest.bgColor);
                    setWireFrame(latest.wireFrame);
                }
            })
            .catch(err => console.log(err.message));
    }, []);

    // Color drag karte waqt baar baar save na ho, isliye thoda wait
    const saveSettings = (color, wireframe) => {
        clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            axios.post(SETTINGS_URL, { bgColor: color, wireFrame: wireframe })
                .catch(err => console.log(err.message));
        }, 500);
    };

    const changeColor = (color) => {
        setBgColor(color);
        saveSettings(color, wireFrame);
    };

    const toggleWireframe = () => {
        setWireFrame(!wireFrame);
        saveSettings(bgColor, !wireFrame);
    };

    return (
        <div className="app">

            <header className="header">
                <h1>3D Product Studio</h1>
                <p className="subtitle">Upload, preview and customize your 3D products</p>
            </header>

            <main className="layout">

                <section className="viewer-panel">
                    <Viewer modelUrl={modelUrl} bgColor={bgColor} wireFrame={wireFrame} />
                </section>

                <aside className="sidebar">

                    <div className="card">
                        <Product onUploadSuccess={setModelUrl} />
                    </div>

                    <div className="card">
                        <h2>Model Settings</h2>

                        <div className="setting-row">
                            <label htmlFor="bg-color">Background Color</label>
                            <input
                                id="bg-color"
                                type="color"
                                value={bgColor}
                                onChange={(e) => changeColor(e.target.value)}
                            />
                        </div>

                        <div className="setting-row">
                            <span>Wireframe Mode</span>
                            <button
                                type="button"
                                className={wireFrame ? "toggle on" : "toggle"}
                                role="switch"
                                aria-checked={wireFrame}
                                aria-label="Wireframe Mode"
                                onClick={toggleWireframe}
                            />
                        </div>
                    </div>

                </aside>

            </main>

            <p className="footer">3D Product Viewer | Powered by Three.js</p>

        </div>
    );
};

export default App;