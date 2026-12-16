import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const Viewer = ({ modelUrl, bgColor, wireFrame }) => {

    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const modelRef = useRef(null);
    const cameraRef = useRef(null);
    const controlsRef = useRef(null);
    const loaderRef = useRef(null);

    const wireRef = useRef(wireFrame);

    const applyWireframe = (model) => {
        model.traverse(child => {
            if (child.isMesh) {
                [].concat(child.material).forEach(m => { m.wireframe = wireRef.current; });
            }
        });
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

            applyWireframe(model);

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
                    maxSize * 0.3,
                    maxSize * 1.5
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
            60, 1, 0.01, 1000
        );

        camera.position.z = 5;
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(window.devicePixelRatio);

        const mount = mountRef.current;
        mount.appendChild(renderer.domElement);

        // Canvas hamesha box ke size ka rahe
        const resize = () => {
            const { clientWidth, clientHeight } = mount;
            if (!clientWidth || !clientHeight) return;
            renderer.setSize(clientWidth, clientHeight);
            camera.aspect = clientWidth / clientHeight;
            camera.updateProjectionMatrix();
        };
        const observer = new ResizeObserver(resize);
        observer.observe(mount);
        resize();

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
            observer.disconnect();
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

        wireRef.current = wireFrame;

        if (modelRef.current) {
            applyWireframe(modelRef.current);
        }

    }, [wireFrame]);

    return <div className="viewer" ref={mountRef}></div>;
};

export default Viewer;