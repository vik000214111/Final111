// Tree Hub Prototype - Low Fidelity 3D Visualization
class TreeHub {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.tree = null;
        this.leaves = [];
        this.currentView = 'hub'; // 'hub' or season name
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isShiftPressed = false;
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.cameraRotation = { x: 0, y: 0 };
        this.hoveredLeaf = null;

        this.seasons = [
            { name: 'Spring', color: 0x88cc88, position: { x: -3, y: 4, z: 2 } },
            { name: 'Summer', color: 0xccaa44, position: { x: 3, y: 4, z: 2 } },
            { name: 'Autumn', color: 0xcc6644, position: { x: -3, y: 2, z: -2 } },
            { name: 'Winter', color: 0x88aacc, position: { x: 3, y: 2, z: -2 } }
        ];

        this.init();
        this.createTree();
        this.createLeafPortals();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a1a);

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 3, 15);
        this.camera.lookAt(0, 3, 0);

        // Renderer setup
        const container = document.getElementById('canvas-container');
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        container.appendChild(this.renderer.domElement);

        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 2);
        this.scene.add(ambientLight);

        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
        directionalLight.position.set(5, 10, 5);
        this.scene.add(directionalLight);
    }

    createTree() {
        this.tree = new THREE.Group();

        // Create trunk with line mesh
        const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.5, 4, 8);
        const trunkEdges = new THREE.EdgesGeometry(trunkGeometry);
        const trunkLine = new THREE.LineSegments(
            trunkEdges,
            new THREE.LineBasicMaterial({ color: 0x666666 })
        );
        trunkLine.position.y = 2;
        this.tree.add(trunkLine);

        // Create trunk point cloud
        const trunkPoints = this.createPointCloud(trunkGeometry, 0x555555, 100);
        trunkPoints.position.y = 2;
        this.tree.add(trunkPoints);

        // Create main branches
        this.createBranch(this.tree, { x: 0, y: 4, z: 0 }, { x: -2, y: 5.5, z: 1.5 }, 0.2);
        this.createBranch(this.tree, { x: 0, y: 4, z: 0 }, { x: 2, y: 5.5, z: 1.5 }, 0.2);
        this.createBranch(this.tree, { x: 0, y: 4, z: 0 }, { x: -2, y: 3.5, z: -1.5 }, 0.2);
        this.createBranch(this.tree, { x: 0, y: 4, z: 0 }, { x: 2, y: 3.5, z: -1.5 }, 0.2);

        // Create smaller branches
        this.createBranch(this.tree, { x: -2, y: 5.5, z: 1.5 }, { x: -3, y: 4.5, z: 2 }, 0.1);
        this.createBranch(this.tree, { x: 2, y: 5.5, z: 1.5 }, { x: 3, y: 4.5, z: 2 }, 0.1);
        this.createBranch(this.tree, { x: -2, y: 3.5, z: -1.5 }, { x: -3, y: 2.5, z: -2 }, 0.1);
        this.createBranch(this.tree, { x: 2, y: 3.5, z: -1.5 }, { x: 3, y: 2.5, z: -2 }, 0.1);

        this.scene.add(this.tree);
    }

    createBranch(parent, start, end, thickness) {
        const direction = new THREE.Vector3(
            end.x - start.x,
            end.y - start.y,
            end.z - start.z
        );
        const length = direction.length();
        const branchGeometry = new THREE.CylinderGeometry(thickness, thickness * 0.7, length, 6);

        // Line mesh for branch
        const branchEdges = new THREE.EdgesGeometry(branchGeometry);
        const branchLine = new THREE.LineSegments(
            branchEdges,
            new THREE.LineBasicMaterial({ color: 0x666666 })
        );

        // Position and rotate branch
        branchLine.position.set(
            (start.x + end.x) / 2,
            (start.y + end.y) / 2,
            (start.z + end.z) / 2
        );

        const axis = new THREE.Vector3(0, 1, 0);
        direction.normalize();
        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(axis, direction);
        branchLine.quaternion.copy(quaternion);

        parent.add(branchLine);

        // Point cloud for branch
        const branchPoints = this.createPointCloud(branchGeometry, 0x555555, 30);
        branchPoints.position.copy(branchLine.position);
        branchPoints.quaternion.copy(branchLine.quaternion);
        parent.add(branchPoints);
    }

    createPointCloud(geometry, color, count) {
        const positions = [];
        const vertices = geometry.attributes.position;

        for (let i = 0; i < count; i++) {
            const randomIndex = Math.floor(Math.random() * vertices.count);
            positions.push(
                vertices.getX(randomIndex),
                vertices.getY(randomIndex),
                vertices.getZ(randomIndex)
            );
        }

        const pointsGeometry = new THREE.BufferGeometry();
        pointsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

        const pointsMaterial = new THREE.PointsMaterial({
            color: color,
            size: 0.08,
            sizeAttenuation: true
        });

        return new THREE.Points(pointsGeometry, pointsMaterial);
    }

    createLeafPortals() {
        this.seasons.forEach(season => {
            const leaf = this.createLeaf(season);
            this.leaves.push(leaf);
            this.tree.add(leaf);
        });
    }

    createLeaf(season) {
        const group = new THREE.Group();
        group.userData = { season: season.name, color: season.color };

        // Leaf shape (simple ellipse/diamond shape)
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0.8);
        leafShape.quadraticCurveTo(0.4, 0.4, 0.5, 0);
        leafShape.quadraticCurveTo(0.4, -0.4, 0, -0.8);
        leafShape.quadraticCurveTo(-0.4, -0.4, -0.5, 0);
        leafShape.quadraticCurveTo(-0.4, 0.4, 0, 0.8);

        // Leaf mesh with edges
        const leafGeometry = new THREE.ShapeGeometry(leafShape);
        const leafMaterial = new THREE.MeshBasicMaterial({
            color: season.color,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        const leafMesh = new THREE.Mesh(leafGeometry, leafMaterial);
        group.add(leafMesh);

        // Leaf outline
        const leafEdges = new THREE.EdgesGeometry(leafGeometry);
        const leafLine = new THREE.LineSegments(
            leafEdges,
            new THREE.LineBasicMaterial({ color: season.color })
        );
        group.add(leafLine);

        // Leaf point cloud
        const leafPoints = this.createPointCloud(leafGeometry, season.color, 50);
        group.add(leafPoints);

        // Position the leaf
        group.position.set(season.position.x, season.position.y, season.position.z);

        // Rotate to face camera slightly
        group.rotation.y = Math.atan2(season.position.x, season.position.z);

        return group;
    }

    setupEventListeners() {
        // Mouse move for raycasting and tooltips
        window.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

            if (this.currentView === 'hub') {
                this.checkLeafHover();
            }

            // Handle dragging for rotation
            if (this.isDragging && this.isShiftPressed) {
                const deltaX = event.clientX - this.previousMousePosition.x;
                const deltaY = event.clientY - this.previousMousePosition.y;

                this.cameraRotation.y += deltaX * 0.005;
                this.cameraRotation.x += deltaY * 0.005;

                this.cameraRotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.cameraRotation.x));

                this.updateCameraPosition();
            }

            this.previousMousePosition = {
                x: event.clientX,
                y: event.clientY
            };
        });

        // Click handler for leaf portals
        window.addEventListener('click', (event) => {
            if (this.currentView === 'hub' && !this.isShiftPressed) {
                this.checkLeafClick();
            }
        });

        // Mouse down/up for dragging
        window.addEventListener('mousedown', (event) => {
            this.isDragging = true;
            this.previousMousePosition = {
                x: event.clientX,
                y: event.clientY
            };
        });

        window.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        // Keyboard events
        window.addEventListener('keydown', (event) => {
            if (event.key === 'Shift') {
                this.isShiftPressed = true;
                this.renderer.domElement.style.cursor = 'grab';
            }
        });

        window.addEventListener('keyup', (event) => {
            if (event.key === 'Shift') {
                this.isShiftPressed = false;
                this.renderer.domElement.style.cursor = 'default';
            }
        });

        // Mouse wheel for zoom
        window.addEventListener('wheel', (event) => {
            event.preventDefault();
            const zoomSpeed = 0.5;
            const distance = this.camera.position.length();
            const newDistance = distance + (event.deltaY > 0 ? zoomSpeed : -zoomSpeed);
            const clampedDistance = Math.max(8, Math.min(25, newDistance));

            const ratio = clampedDistance / distance;
            this.camera.position.multiplyScalar(ratio);
        }, { passive: false });

        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Back button
        document.getElementById('back-button').addEventListener('click', () => {
            this.returnToHub();
        });

        // Show tooltip on hover over canvas
        const container = document.getElementById('canvas-container');
        container.addEventListener('mouseenter', () => {
            if (this.currentView === 'hub') {
                document.getElementById('tooltip').classList.add('visible');
            }
        });

        container.addEventListener('mouseleave', () => {
            document.getElementById('tooltip').classList.remove('visible');
        });
    }

    checkLeafHover() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.leaves, true);

        if (intersects.length > 0) {
            const leaf = intersects[0].object.parent;
            if (leaf.userData.season) {
                if (this.hoveredLeaf !== leaf) {
                    this.hoveredLeaf = leaf;
                    this.showSeasonLabel(leaf.userData.season);
                    this.renderer.domElement.style.cursor = 'pointer';
                }
            }
        } else {
            if (this.hoveredLeaf) {
                this.hoveredLeaf = null;
                this.hideSeasonLabel();
                this.renderer.domElement.style.cursor = this.isShiftPressed ? 'grab' : 'default';
            }
        }
    }

    checkLeafClick() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.leaves, true);

        if (intersects.length > 0) {
            const leaf = intersects[0].object.parent;
            if (leaf.userData.season) {
                this.enterSeasonRoom(leaf.userData.season);
            }
        }
    }

    showSeasonLabel(seasonName) {
        const label = document.getElementById('season-label');
        label.textContent = seasonName;
        label.classList.add('visible');
    }

    hideSeasonLabel() {
        const label = document.getElementById('season-label');
        label.classList.remove('visible');
    }

    enterSeasonRoom(seasonName) {
        this.currentView = seasonName;
        document.getElementById('back-button').style.display = 'block';
        document.getElementById('tooltip').classList.remove('visible');
        this.hideSeasonLabel();

        // Clear the scene
        this.scene.remove(this.tree);
        this.leaves = [];

        // Create placeholder room
        this.createSeasonRoom(seasonName);
    }

    createSeasonRoom(seasonName) {
        const season = this.seasons.find(s => s.name === seasonName);

        // Create a simple wireframe room
        const roomGroup = new THREE.Group();

        // Floor grid
        const gridHelper = new THREE.GridHelper(10, 10, season.color, 0x444444);
        roomGroup.add(gridHelper);

        // Room walls (wireframe boxes)
        const wallGeometry = new THREE.BoxGeometry(10, 6, 0.1);
        const wallEdges = new THREE.EdgesGeometry(wallGeometry);
        const wallMaterial = new THREE.LineBasicMaterial({ color: season.color });

        // Back wall
        const backWall = new THREE.LineSegments(wallEdges, wallMaterial);
        backWall.position.set(0, 3, -5);
        roomGroup.add(backWall);

        // Left wall
        const leftWallGeometry = new THREE.BoxGeometry(0.1, 6, 10);
        const leftWallEdges = new THREE.EdgesGeometry(leftWallGeometry);
        const leftWall = new THREE.LineSegments(leftWallEdges, wallMaterial);
        leftWall.position.set(-5, 3, 0);
        roomGroup.add(leftWall);

        // Right wall
        const rightWall = new THREE.LineSegments(leftWallEdges, wallMaterial);
        rightWall.position.set(5, 3, 0);
        roomGroup.add(rightWall);

        // Add some placeholder objects (circles/dots)
        for (let i = 0; i < 5; i++) {
            const circleGeometry = new THREE.CircleGeometry(0.5, 16);
            const circleEdges = new THREE.EdgesGeometry(circleGeometry);
            const circle = new THREE.LineSegments(
                circleEdges,
                new THREE.LineBasicMaterial({ color: season.color })
            );
            circle.position.set(
                Math.random() * 6 - 3,
                Math.random() * 4 + 1,
                Math.random() * 6 - 3
            );
            circle.rotation.y = Math.random() * Math.PI;
            roomGroup.add(circle);

            // Add point cloud to circles
            const points = this.createPointCloud(circleGeometry, season.color, 30);
            points.position.copy(circle.position);
            points.rotation.copy(circle.rotation);
            roomGroup.add(points);
        }

        // Add text label
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        context.fillStyle = '#666666';
        context.fillRect(0, 0, 512, 128);
        context.font = '48px Courier New';
        context.fillStyle = '#cccccc';
        context.textAlign = 'center';
        context.fillText(seasonName + ' Room', 256, 80);

        const texture = new THREE.CanvasTexture(canvas);
        const labelMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
        const labelGeometry = new THREE.PlaneGeometry(4, 1);
        const label = new THREE.Mesh(labelGeometry, labelMaterial);
        label.position.set(0, 5, -4.9);
        roomGroup.add(label);

        this.scene.add(roomGroup);
        this.seasonRoom = roomGroup;

        // Reset camera position
        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 3, 0);
        this.cameraRotation = { x: 0, y: 0 };
    }

    returnToHub() {
        this.currentView = 'hub';
        document.getElementById('back-button').style.display = 'none';

        // Clear season room
        if (this.seasonRoom) {
            this.scene.remove(this.seasonRoom);
            this.seasonRoom = null;
        }

        // Recreate tree
        this.leaves = [];
        this.createTree();
        this.createLeafPortals();

        // Reset camera
        this.camera.position.set(0, 3, 15);
        this.camera.lookAt(0, 3, 0);
        this.cameraRotation = { x: 0, y: 0 };
    }

    updateCameraPosition() {
        const distance = 15;
        const x = distance * Math.sin(this.cameraRotation.y) * Math.cos(this.cameraRotation.x);
        const y = 3 + distance * Math.sin(this.cameraRotation.x);
        const z = distance * Math.cos(this.cameraRotation.y) * Math.cos(this.cameraRotation.x);

        this.camera.position.set(x, y, z);
        this.camera.lookAt(0, 3, 0);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Gentle rotation of leaves
        if (this.currentView === 'hub') {
            this.leaves.forEach((leaf, index) => {
                leaf.rotation.y += 0.002 * (index % 2 === 0 ? 1 : -1);
                leaf.position.y += Math.sin(Date.now() * 0.001 + index) * 0.001;
            });
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the tree hub when the page loads
window.addEventListener('DOMContentLoaded', () => {
    new TreeHub();
});
