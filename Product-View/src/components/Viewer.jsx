
import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const Viewer = ({ modelUrl }) => {

    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const modelRef = useRef(null);
    const cameraRef = useRef(null);
    const controlsRef = useRef(null);
    const loaderRef = useRef(null);

    const [bgColor, setBgColor] = useState("#eeeeee");
    const [wireFrame, setWireFrame] = useState(false);

    const API_URL = `${import.meta.env.VITE_API_URL}/api/settings`;

    // GET Settings
    useEffect(() => {
        axios.get(API_URL)
            .then(res => {
                const settings = res.data.data;

                if (settings && settings.length > 0) {
                    setBgColor(settings[0].bgColor);
                    setWireFrame(settings[0].wireFrame);
                }
            })
            .catch(err => console.log(err.message));
    }, []);

    // Save Settings
    const saveSettings = async (color, wireframe) => {
        try {
            await axios.post(API_URL, {
                bgColor: color,
                wireFrame: wireframe
            });
        } catch (error) {
            console.log(error.message);
        }
    };

    // Load Model
    const loadModel = (url) => {

        if (!url || typeof url !== "string") {
            console.log("Invalid Model URL:", url);
            return;
        }

        const loader = loaderRef.current;

        loader.load(url, (gltf) => {

            if (modelRef.current) {
                sceneRef.current.remove(modelRef.current);
            }

            const model = gltf.scene;

            modelRef.current = model;

            model.traverse(child => {
                if (child.isMesh) {
                    child.material.wireframe = wireFrame;
                }
            });

            sceneRef.current.add(model);

            // Center Model
            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());

            model.position.sub(center);

            // Camera Focus
            const maxSize = Math.max(size.x, size.y, size.z);

            if (maxSize > 0) {

                cameraRef.current.position.set(
                    0,
                    maxSize * 0.5,
                    maxSize * 2.5
                );

                cameraRef.current.near = 0.01;
                cameraRef.current.far = maxSize * 100;
                cameraRef.current.updateProjectionMatrix();

                controlsRef.current.target.set(0, 0, 0);
                controlsRef.current.update();
            }

            console.log("Model Loaded:", url);

        }, undefined, error => {
            console.log("Model Error:", error);
        });
    };

    // Three.js Setup
    useEffect(() => {

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(bgColor);
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(
            75, 1200 / 500, 0.01, 1000
        );

        camera.position.z = 5;
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(1200, 500);

        mountRef.current.appendChild(renderer.domElement);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controlsRef.current = controls;

        loaderRef.current = new GLTFLoader();

        scene.add(new THREE.AmbientLight(0xffffff, 2));

        const light = new THREE.DirectionalLight(0xffffff, 2);
        light.position.set(5, 5, 5);
        scene.add(light);

        let animationId;

        const animate = () => {
            animationId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(animationId);
            controls.dispose();
            renderer.dispose();

            if (mountRef.current?.contains(renderer.domElement)) {
                mountRef.current.removeChild(renderer.domElement);
            }

            scene.clear();
            modelRef.current = null;
            sceneRef.current = null;
            loaderRef.current = null;
        };

    }, []);

    // Load Default / New Model
    useEffect(() => {

        if (!sceneRef.current || !loaderRef.current) return;

        const url = modelUrl || "/Products/helmet.glb";

        loadModel(url);

    }, [modelUrl]);

    // Update Background Color
    useEffect(() => {

        if (sceneRef.current) {
            sceneRef.current.background = new THREE.Color(bgColor);
        }

    }, [bgColor]);

    // Update Wireframe
    useEffect(() => {

        if (modelRef.current) {
            modelRef.current.traverse(child => {
                if (child.isMesh) {
                    child.material.wireframe = wireFrame;
                }
            });
        }

    }, [wireFrame]);

    return (
        <>
            <div className="controls">

                <label>Background Color:</label>

                <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => {
                        const color = e.target.value;
                        setBgColor(color);
                        saveSettings(color, wireFrame);
                    }}
                />

                <button onClick={() => {
                    const value = !wireFrame;
                    setWireFrame(value);
                    saveSettings(bgColor, value);
                }}>
                    {wireFrame ? "Normal Mode" : "Wireframe Mode"}
                </button>

            </div>

            <div className="viewer" ref={mountRef}></div>
        </>
    );
};

export default Viewer;
