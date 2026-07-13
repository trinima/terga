'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import SpriteText from 'three-spritetext';
import {
    buildAtomCoordinates,
    buildBonds,
    calculateFitScale,
    centerAtoms,
    getCpkStyle,
} from './compoundVisualizationData';

function disposeMaterial(material) {
    if (!material) {
        return;
    }

    if (material.map) {
        material.map.dispose();
    }

    material.dispose();
}

function disposeSceneGraph(scene) {
    scene.traverse((node) => {
        if (node.geometry) {
            node.geometry.dispose();
        }

        if (Array.isArray(node.material)) {
            node.material.forEach((material) => disposeMaterial(material));
        } else if (node.material) {
            disposeMaterial(node.material);
        }
    });
}

function fitCameraToRadius(camera, aspectRatio, modelRadius, fitOffset = 1.4) {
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

function BallAndStickVisualization({ compound }) {
    const containerRef = useRef(null);
    const sourceAtoms = useMemo(() => buildAtomCoordinates(compound), [compound]);
    const bonds = useMemo(() => buildBonds(compound), [compound]);
    const hasRenderableAtoms = sourceAtoms.length > 0;

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return undefined;
        }

        if (sourceAtoms.length === 0) {
            container.innerHTML = '';
            return undefined;
        }

        const atoms = centerAtoms(sourceAtoms);
        const scale = calculateFitScale(atoms, 2.2);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(window.devicePixelRatio || 1);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 8);
        scene.add(ambientLight);
        scene.add(directionalLight);

        const modelGroup = new THREE.Group();
        scene.add(modelGroup);

        const atomPositions = new Map();

        let modelRadius = 0;

        atoms.forEach((atom) => {
            const style = getCpkStyle(atom.symbol);
            const atomRadius = Math.max(0.12, style.radius * 0.095);
            const geometry = new THREE.SphereGeometry(atomRadius, 24, 24);
            const material = new THREE.MeshStandardMaterial({
                color: style.color,
                roughness: 0.45,
                metalness: 0.1,
            });
            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.set(atom.x * scale, atom.y * scale, atom.z * scale);
            modelGroup.add(sphere);
            atomPositions.set(atom.atomId, sphere.position.clone());

            const label = new SpriteText(atom.symbol, 0.24, '#111827');
            label.position.set(
                sphere.position.x + 0.22,
                sphere.position.y + 0.22,
                sphere.position.z
            );
            modelGroup.add(label);
        });

        bonds.forEach((bond) => {
            const start = atomPositions.get(bond.from);
            const end = atomPositions.get(bond.to);
            if (!start || !end) {
                return;
            }

            const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
            const material = new THREE.LineBasicMaterial({ color: '#4B5563' });
            const line = new THREE.Line(geometry, material);
            modelGroup.add(line);
        });

        modelRadius = getObjectRadius(modelGroup);

        const resize = () => {
            const width = container.clientWidth || 320;
            const height = container.clientHeight || 256;
            renderer.setSize(width, height, true);
            fitCameraToRadius(camera, width / height, modelRadius, 1.95);
        };

        container.innerHTML = '';
        container.appendChild(renderer.domElement);
        resize();

        let animationFrame = 0;
        const animate = () => {
            modelGroup.rotation.y += 0.005;
            renderer.render(scene, camera);
            animationFrame = window.requestAnimationFrame(animate);
        };

        animate();

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);

        return () => {
            window.cancelAnimationFrame(animationFrame);
            resizeObserver.disconnect();
            renderer.dispose();
            disposeSceneGraph(scene);

            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [bonds, sourceAtoms]);

    if (!hasRenderableAtoms) {
        return <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-400">
            3D coordinates are unavailable for this compound.
        </div>;
    }

    return <div ref={containerRef} className="h-64 w-full overflow-hidden rounded-md border border-gray-200 bg-gray-50" />;
}

export { BallAndStickVisualization };