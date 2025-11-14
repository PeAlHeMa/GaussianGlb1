# 🎨 Gaussian Splatting + glTF Viewer

Web viewer that allows visualizing **Gaussian Splatting** models integrated with **glTF/GLB** models in the same 3D scene.

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```
### 2. Add your models
Place your files in the `public/models/` folder:
- `splat-model.ksplat` (or `.ply`)
- `model.glb` (or `.gltf`)

### 3. Configure paths
Open `src/main.js` and modify the lines:
```javascript
// Line ~XX: Gaussian Splatting model path
const SPLAT_MODEL_PATH = '/models/YOUR-MODEL.ksplat';

// Line ~XX: glTF/GLB model path
const GLTF_MODEL_PATH = '/models/YOUR-MODEL.glb';
```
### 4. Run development server
```bash
npm run dev
```
Open your browser at `http://localhost:5173/`

## 🎮 Controls
- **Left click + drag:** Rotate camera
- **Mouse wheel:** Zoom
- **Right click + drag:** Pan (move camera)

## 📁 Structure
- `public/models/` → Your 3D models (add them here)
- `src/main.js`   → Main viewer logic
- `src/style.css`  → Interface styles
- `index.html`     → Base HTML structure

## 🛠️ Customization

### Adjust glTF model position
In `src/main.js`, find the section `// CONFIGURE POSITION AND SCALE`:
```javascript
gltfModel.position.set(x, y, z);  // Coordinates
gltfModel.scale.set(sx, sy, sz);  // Scale
```

### Add more glTF models
Duplicate the glTF loading function and modify the paths.

## 📦 Build for production
```bash
npm run build
```
Optimized files will be in `dist/`
