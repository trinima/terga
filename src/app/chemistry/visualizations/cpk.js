'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
    buildAtomCoordinates,
    calculateFitScale,
    centerAtoms,
    getCpkStyle,
} from './compoundVisualizationData';

function disposeSceneGraph(scene) {
    scene.traverse((node) => {
        if (node.geometry) {
            node.geometry.dispose();
        }

        if (Array.isArray(node.material)) {
            node.material.forEach((material) => material.dispose());
        } else if (node.material) {
            node.material.dispose();
        }
    });
}

function fitCameraToRadius(camera, aspectRatio, modelRadius, fitOffset = 1.5) {
    const safeAspect = aspectRatio > 0 ? aspectRatio : 1;
    const radius = Math.max(modelRadius, 0.5);
    const halfFovRadians = THREE.MathUtils.degToRad(camera.fov / 2);
    const fitHeightDistance = radius / Math.tan(halfFovRadians);
    const fitWidthDistance = radius / (safeAspect * Math.tan(halfFovRadians));
    const distance = Math.max(fitHeightDistance, fitWidthDistance) * fitOffset;

    camera.aspect = safeAspect;
    camera.position.set(0, 0, distance);
    camera.near = Math.max(0.1, distance / 100);
    camera.far = Math.max(100, distance * 20);
    camera.updateProjectionMatrix();
}

function getObjectRadius(object3D) {
    const boundingBox = new THREE.Box3().setFromObject(object3D);
    const boundingSphere = boundingBox.getBoundingSphere(new THREE.Sphere());
    return Number.isFinite(boundingSphere?.radius) && boundingSphere.radius > 0
        ? boundingSphere.radius
        : 1;
}

function CpkVisualization({ compound }) {
    const containerRef = useRef(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return undefined;
        }

        const sourceAtoms = buildAtomCoordinates(compound);
        if (sourceAtoms.length === 0) {
            container.innerHTML = '';
            return undefined;
        }

        const atoms = centerAtoms(sourceAtoms);
        const scale = calculateFitScale(atoms, 1.9);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(window.devicePixelRatio || 1);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.95);
        directionalLight.position.set(4, 6, 8);
        const pointLight = new THREE.PointLight(0xffffff, 0.45, 0);
        pointLight.position.set(-5, 8, 5);
        scene.add(ambientLight);
        scene.add(directionalLight);
        scene.add(pointLight);

        const modelGroup = new THREE.Group();
        scene.add(modelGroup);

        let modelRadius = 0;

        atoms.forEach((atom) => {
            const style = getCpkStyle(atom.symbol);
            const radius = Math.max(0.18, style.radius * 0.17);
            const geometry = new THREE.SphereGeometry(radius, 30, 30);
            const material = new THREE.MeshStandardMaterial({
                color: style.color,
                roughness: 0.35,
                metalness: 0.05,
            });
            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.set(atom.x * scale, atom.y * scale, atom.z * scale);
            modelGroup.add(sphere);
        });

        modelRadius = getObjectRadius(modelGroup);

        const resize = () => {
            const width = container.clientWidth || 320;
            const height = container.clientHeight || 256;
            renderer.setSize(width, height, true);
            fitCameraToRadius(camera, width / height, modelRadius, 2.1);
        };

        container.innerHTML = '';
        container.appendChild(renderer.domElement);
        resize();

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.minDistance = modelRadius * 1.2;
        controls.maxDistance = modelRadius * 6;

        let animationFrame = 0;
        const animate = () => {
            controls.update();
            renderer.render(scene, camera);
            animationFrame = window.requestAnimationFrame(animate);
        };

        animate();

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);

        return () => {
            window.cancelAnimationFrame(animationFrame);
            controls.dispose();
            resizeObserver.disconnect();
            renderer.dispose();
            disposeSceneGraph(scene);

            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [compound]);

    if (!Array.isArray(compound?.coordinates) || compound.coordinates.length === 0) {
        return <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-400">
            CPK view is unavailable for this compound.
        </div>;
    }

    return <div ref={containerRef} className="h-64 w-full overflow-hidden rounded-md border border-gray-200 bg-gray-50" />;
}

export { CpkVisualization };