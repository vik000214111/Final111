# Tree Hub Prototype

A low-fidelity 3D interactive prototype of a seasonal tree hub visualization.

## Features

- **Central Tree**: Rendered using line-mesh structures and point-cloud dots
- **Seasonal Portals**: Four leaf portals representing Spring, Summer, Autumn, and Winter
- **Interactive Navigation**: Click on any leaf to enter the corresponding seasonal room
- **3D Controls**: Hold Shift and drag to orbit around the tree
- **Hover Tooltips**: Display interaction hints when hovering over the canvas
- **Minimal Design**: Gray boxes, circles, and simple dot patterns

## How to Use

1. Open `index.html` in a modern web browser
2. View the central tree with four seasonal leaf portals
3. Hover over leaves to see their season names
4. Click on a leaf to enter that seasonal room
5. Hold Shift and drag to rotate the camera around the tree
6. Use mouse wheel to zoom in/out
7. Click "Back to Tree Hub" to return from a seasonal room

## Controls

- **Click**: Select and enter seasonal portals
- **Shift + Drag**: Rotate camera around the tree
- **Mouse Wheel**: Zoom in/out
- **Hover**: Display season labels and tooltips

## Technical Details

- Built with Three.js (WebGL)
- Vanilla JavaScript (no framework dependencies)
- Point-cloud and line-mesh rendering
- Raycasting for interactive selection
- Responsive canvas that adapts to window size

## Seasonal Portals

1. **Spring** (Green) - Upper left
2. **Summer** (Yellow) - Upper right
3. **Autumn** (Orange) - Lower left
4. **Winter** (Blue) - Lower right

Each seasonal room is a placeholder wireframe space with simple geometric elements.
