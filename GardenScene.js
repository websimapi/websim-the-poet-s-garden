import * as THREE from 'three';
import * as TWEEN from '@tweenjs/tween.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class GardenScene {
    constructor(canvas) {
        this.canvas = canvas;
        this.flowers = [];
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        
        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();
        
        this.setupScene();
        this.setupLights();
        this.setupControls();
        this.animate();

        window.addEventListener('resize', () => this.onResize());
    }

    setupScene() {
        // Fog for atmosphere
        this.scene.fog = new THREE.FogExp2(0xd6e4ff, 0.02);
        this.scene.background = new THREE.Color(0xd6e4ff);

        // Ground
        const geometry = new THREE.CircleGeometry(40, 64);
        const textureLoader = new THREE.TextureLoader();
        const groundTexture = textureLoader.load('ground_texture.png');
        groundTexture.wrapS = THREE.RepeatWrapping;
        groundTexture.wrapT = THREE.RepeatWrapping;
        groundTexture.repeat.set(8, 8);
        
        const material = new THREE.MeshStandardMaterial({ 
            map: groundTexture,
            roughness: 0.8,
            color: 0xddffdd
        });
        
        this.ground = new THREE.Mesh(geometry, material);
        this.ground.rotation.x = -Math.PI / 2;
        this.ground.receiveShadow = true;
        this.scene.add(this.ground);

        // Sky dome (simple gradient implication via background, but let's add a sphere)
        const skyGeo = new THREE.SphereGeometry(100, 32, 32);
        const skyMat = new THREE.MeshBasicMaterial({
            map: textureLoader.load('sky_texture.png'),
            side: THREE.BackSide,
            fog: false
        });
        const sky = new THREE.Mesh(skyGeo, skyMat);
        this.scene.add(sky);
        
        this.camera.position.set(0, 5, 10);
        this.camera.lookAt(0, 0, 0);
    }

    setupLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xfffaed, 1);
        dirLight.position.set(10, 20, 10);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        this.scene.add(dirLight);
    }

    setupControls() {
        this.controls = new OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.maxPolarAngle = Math.PI / 2 - 0.1; // Don't go below ground
        this.controls.minDistance = 3;
        this.controls.maxDistance = 20;
    }

    async growFlower(poemData) {
        // Random position on the ground, within radius 15
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 10;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        // Create a simple flower mesh
        // Stem
        const stemGeo = new THREE.CylinderGeometry(0.05, 0.08, 2, 8);
        const stemMat = new THREE.MeshStandardMaterial({ color: 0x4caf50 });
        const stem = new THREE.Mesh(stemGeo, stemMat);
        stem.position.set(0, 1, 0);
        stem.castShadow = true;

        // Petals group
        const petalGroup = new THREE.Group();
        petalGroup.position.set(0, 2, 0);

        // Procedural petals
        const petalCount = 5 + Math.floor(Math.random() * 5);
        const petalColor = new THREE.Color().setHSL(Math.random(), 0.8, 0.6);
        const petalGeo = new THREE.SphereGeometry(0.3, 8, 8);
        petalGeo.scale(1, 0.2, 2); 
        const petalMat = new THREE.MeshStandardMaterial({ color: petalColor });

        for (let i = 0; i < petalCount; i++) {
            const petal = new THREE.Mesh(petalGeo, petalMat);
            const rotation = (i / petalCount) * Math.PI * 2;
            petal.rotation.y = rotation;
            petal.translateZ(0.4);
            petal.rotateX(-0.5);
            petalGroup.add(petal);
        }
        
        // Center
        const centerGeo = new THREE.SphereGeometry(0.25, 16, 16);
        const centerMat = new THREE.MeshStandardMaterial({ color: 0xffd700 });
        const center = new THREE.Mesh(centerGeo, centerMat);
        petalGroup.add(center);

        // Whole flower
        const flower = new THREE.Group();
        flower.add(stem);
        flower.add(petalGroup);
        flower.position.set(x, 0, z);
        flower.scale.set(0, 0, 0); // Start tiny
        
        // Store poem data on the object
        flower.userData = { 
            isFlower: true, 
            poem: poemData 
        };

        this.scene.add(flower);
        this.flowers.push(flower);

        // Animate growth
        new TWEEN.Tween(flower.scale)
            .to({ x: 1, y: 1, z: 1 }, 2000)
            .easing(TWEEN.Easing.Elastic.Out)
            .start();

        return flower;
    }

    checkIntersections(x, y, onClick) {
        this.pointer.x = (x / window.innerWidth) * 2 - 1;
        this.pointer.y = -(y / window.innerHeight) * 2 + 1;

        this.raycaster.setFromCamera(this.pointer, this.camera);
        
        // Recurse to find children (petals, etc), but we need the root flower object
        const intersects = this.raycaster.intersectObjects(this.flowers, true);

        if (intersects.length > 0) {
            // Traverse up to find the group with the data
            let obj = intersects[0].object;
            while(obj.parent && !obj.userData.isFlower) {
                obj = obj.parent;
            }
            if (obj.userData.isFlower) {
                onClick(obj.userData.poem);
            }
        }
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate(time) {
        requestAnimationFrame((t) => this.animate(t));
        TWEEN.update(time);
        this.controls.update();
        
        // Gentle sway for flowers
        this.flowers.forEach((flower, idx) => {
            const petalGroup = flower.children[1];
            if (petalGroup) {
                petalGroup.rotation.z = Math.sin(time * 0.001 + idx) * 0.1;
                petalGroup.rotation.x = Math.sin(time * 0.0015 + idx) * 0.05;
            }
        });

        this.renderer.render(this.scene, this.camera);
    }
}