import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { Scene } from 'three';

// Polyfill for Node.js environment
if (typeof globalThis.self === 'undefined') {
    globalThis.self = globalThis;
}
if (typeof globalThis.window === 'undefined') {
    globalThis.window = globalThis;
}

// Polyfill FileReader for Node.js
if (typeof FileReader === 'undefined') {
    globalThis.FileReader = class FileReader {
        constructor() {
            this.result = null;
            this.onload = null;
            this.onloadend = null;
            this.onerror = null;
            this.readyState = 0; // EMPTY
        }
        readAsArrayBuffer(blob) {
            this.readyState = 1; // LOADING
            try {
                if (blob instanceof Buffer) {
                    this.result = blob.buffer.slice(blob.byteOffset, blob.byteOffset + blob.byteLength);
                } else if (blob instanceof ArrayBuffer) {
                    this.result = blob;
                } else if (blob && blob.buffer) {
                    this.result = blob.buffer.slice(blob.byteOffset, blob.byteOffset + blob.byteLength);
                } else {
                    this.result = new Uint8Array(blob).buffer;
                }
                this.readyState = 2; // DONE
                // Call onloadend (which is what GLTFExporter uses)
                if (this.onloadend) {
                    setTimeout(() => this.onloadend({ target: { result: this.result } }), 0);
                }
                if (this.onload) {
                    setTimeout(() => this.onload({ target: { result: this.result } }), 0);
                }
            } catch (err) {
                this.readyState = 2; // DONE
                if (this.onerror) {
                    setTimeout(() => this.onerror(err), 0);
                }
            }
        }
        readAsDataURL(blob) {
            this.readyState = 1; // LOADING
            try {
                // For Node.js, convert blob to base64
                let buffer;
                if (blob instanceof Buffer) {
                    buffer = blob;
                } else if (blob instanceof ArrayBuffer) {
                    buffer = Buffer.from(blob);
                } else if (blob && blob.buffer) {
                    buffer = Buffer.from(blob.buffer.slice(blob.byteOffset, blob.byteOffset + blob.byteLength));
                } else {
                    buffer = Buffer.from(blob);
                }
                const base64 = buffer.toString('base64');
                this.result = `data:application/octet-stream;base64,${base64}`;
                this.readyState = 2; // DONE
                if (this.onloadend) {
                    setTimeout(() => this.onloadend({ target: { result: this.result } }), 0);
                }
                if (this.onload) {
                    setTimeout(() => this.onload({ target: { result: this.result } }), 0);
                }
            } catch (err) {
                this.readyState = 2; // DONE
                if (this.onerror) {
                    setTimeout(() => this.onerror(err), 0);
                }
            }
        }
    };
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Extracts individual models from a GLB collection file
 * @param {string} inputPath - Path to the input GLB collection file
 * @param {string} outputDir - Directory where extracted models will be saved
 * @param {boolean} extractByMesh - If true, extract each mesh individually; if false, group by root parent
 */
async function extractModels(inputPath, outputDir = null, extractByMesh = false) {
    // Set default output directory if not provided
    if (!outputDir) {
        const inputDir = path.dirname(inputPath);
        const inputName = path.basename(inputPath, path.extname(inputPath));
        outputDir = path.join(inputDir, `${inputName}_extracted`);
    }

    // Create output directory if it doesn't exist
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    console.log(`Loading GLB collection: ${inputPath}`);
    
    // Read the GLB file as binary
    const glbData = fs.readFileSync(inputPath);
    
    // Create GLTFLoader
    const loader = new GLTFLoader();
    
    // Convert Node.js Buffer to ArrayBuffer for Three.js
    const arrayBuffer = glbData.buffer.slice(
        glbData.byteOffset,
        glbData.byteOffset + glbData.byteLength
    );

    // Parse GLB file directly using parse method
    const gltf = await new Promise((resolve, reject) => {
        loader.parse(
            arrayBuffer,
            path.dirname(path.resolve(inputPath)),
            (gltf) => {
                resolve(gltf);
            },
            (error) => {
                reject(error);
            }
        );
    });

    console.log(`Loaded scene with ${gltf.scene.children.length} root children`);
    console.log(`Extraction mode: ${extractByMesh ? 'Individual meshes' : 'Grouped by root parent'}`);

    const models = [];
    
    // If extracting by individual meshes, do that directly
    if (extractByMesh) {
        console.log('Extracting each mesh individually...');
        
        gltf.scene.traverse((object) => {
            if (object.type === 'Mesh') {
                const modelName = object.name || `mesh_${models.length + 1}`;
                console.log(`  Mesh ${models.length + 1}: "${modelName}"`);
                
                // Clone the mesh
                const meshClone = object.clone(true);
                models.push({
                    name: modelName,
                    scene: meshClone,
                    root: meshClone
                });
            }
        });
        
        console.log(`Found ${models.length} meshes to extract individually`);
    } else {
        // Original logic: group by root parent
        const extractedRoots = new Set();
        
        // First pass: collect all meshes and their root parents
        const meshToRootMap = new Map();
        let meshCount = 0;
        
        gltf.scene.traverse((object) => {
            if (object.type === 'Mesh') {
                meshCount++;
                // Find the root parent for this mesh (top-level object before the scene)
                let root = object;
                while (root.parent && root.parent !== gltf.scene && root.parent.type !== 'Scene') {
                    root = root.parent;
                }
                meshToRootMap.set(object, root);
            }
        });

        console.log(`Found ${meshCount} meshes in scene`);

        // Second pass: group meshes by root and extract unique models
        const rootToMeshes = new Map();
        
        for (const [mesh, root] of meshToRootMap) {
            if (!rootToMeshes.has(root)) {
                rootToMeshes.set(root, []);
            }
            rootToMeshes.get(root).push(mesh);
        }

        console.log(`Found ${rootToMeshes.size} unique root parents`);

        // If all meshes share the same root, extract each mesh individually
        if (rootToMeshes.size === 1) {
            console.log('All meshes share same root parent, extracting meshes individually...');
            const [root, meshes] = rootToMeshes.entries().next().value;
            
            // Try to extract by direct children of root first
            if (root.children.length > 0) {
                console.log(`  Root has ${root.children.length} direct children, extracting each as separate model...`);
                root.children.forEach((child, index) => {
                    if (child.type === 'Mesh' || child.children.length > 0) {
                        const modelName = child.name || `model_${models.length + 1}`;
                        const modelScene = child.clone(true);
                        models.push({
                            name: modelName,
                            scene: modelScene,
                            root: child
                        });
                        console.log(`    Model ${models.length}: "${modelName}"`);
                    }
                });
            } else {
                // Fallback: extract each mesh as individual model
                console.log(`  Extracting ${meshes.length} meshes individually...`);
                meshes.forEach((mesh, index) => {
                    const modelName = mesh.name || `model_${index + 1}`;
                    const modelScene = mesh.clone(true);
                    models.push({
                        name: modelName,
                        scene: modelScene,
                        root: mesh
                    });
                    console.log(`    Model ${models.length}: "${modelName}"`);
                });
            }
        } else {
            // Extract each root as a separate model
            for (const [root, meshes] of rootToMeshes) {
                if (!extractedRoots.has(root)) {
                    extractedRoots.add(root);
                    
                    // Get model name from root or mesh
                    let modelName = root.name;
                    if (!modelName || modelName === 'Scene' || modelName === 'Sketchfab_Scene') {
                        // Try to get name from first mesh
                        const firstMesh = meshes[0];
                        modelName = firstMesh.name || `model_${models.length + 1}`;
                    }
                    
                    console.log(`  Model ${models.length + 1}: "${modelName}" (${meshes.length} mesh(es))`);
                    
                    // Clone the root node with all its children
                    const modelScene = root.clone(true);
                    
                    models.push({
                        name: modelName,
                        scene: modelScene,
                        root: root,
                        meshes: meshes
                    });
                }
            }
            
            // If still no models found, try extracting root children directly
            if (models.length === 0) {
                console.log('No meshes found, extracting root children...');
                gltf.scene.children.forEach((child, index) => {
                    const modelScene = child.clone(true);
                    const modelName = child.name || `model_${index + 1}`;
                    models.push({
                        name: modelName,
                        scene: modelScene,
                        root: child
                    });
                });
            }
        }
    }

    console.log(`Found ${models.length} models to extract`);

    // Export each model as a separate GLB file
    const exporter = new GLTFExporter();
    
    for (const model of models) {
        const sanitizedName = model.name.replace(/[^a-zA-Z0-9_-]/g, '_');
        const outputPath = path.join(outputDir, `${sanitizedName}.glb`);
        
        console.log(`Exporting: ${sanitizedName}.glb`);
        
        // Create a proper Scene object for export
        const exportScene = new Scene();
        exportScene.add(model.scene);
        
        // Export as GLB
        const glb = await new Promise((resolve, reject) => {
            let resolved = false;
            const timeout = setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    reject(new Error('Export timeout after 30 seconds'));
                }
            }, 30000);
            
            try {
                exporter.parse(
                    exportScene,
                    (result) => {
                        if (!resolved) {
                            resolved = true;
                            clearTimeout(timeout);
                            if (result) {
                                console.log(`  Export result type: ${result.constructor.name}, size: ${result.byteLength || 'unknown'}`);
                                resolve(result);
                            } else {
                                reject(new Error('Export returned null result'));
                            }
                        }
                    },
                    (error) => {
                        if (!resolved) {
                            resolved = true;
                            clearTimeout(timeout);
                            reject(error);
                        }
                    },
                    {
                        binary: true,
                        includeCustomExtensions: true
                    }
                );
            } catch (error) {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeout);
                    reject(error);
                }
            }
        });

        // Write the GLB file
        if (glb instanceof ArrayBuffer) {
            fs.writeFileSync(outputPath, Buffer.from(glb));
        } else if (glb instanceof Uint8Array) {
            fs.writeFileSync(outputPath, Buffer.from(glb));
        } else if (Buffer.isBuffer(glb)) {
            fs.writeFileSync(outputPath, glb);
        } else {
            throw new Error(`Unexpected export format: ${typeof glb}`);
        }
        console.log(`Saved: ${outputPath}`);
    }

    console.log(`\nExtraction complete! ${models.length} models saved to: ${outputDir}`);
}

// Command line interface
const args = process.argv.slice(2);

if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    console.log('Usage: node extract_glb_models.js <input.glb> [output_dir] [--by-mesh]');
    console.log('\nOptions:');
    console.log('  --by-mesh    Extract each mesh individually (instead of grouping by root parent)');
    console.log('\nExamples:');
    console.log('  node extract_glb_models.js low_poly_trees.glb');
    console.log('  node extract_glb_models.js low_poly_trees.glb ./extracted_trees');
    console.log('  node extract_glb_models.js low_poly_trees.glb ./extracted_trees --by-mesh');
    process.exit(0);
}

const extractByMesh = args.includes('--by-mesh');
const inputPath = args[0];
const outputDir = args.filter(arg => arg !== '--by-mesh' && arg !== inputPath)[0] || null;

if (!fs.existsSync(inputPath)) {
    console.error(`Error: Input file not found: ${inputPath}`);
    process.exit(1);
}

extractModels(inputPath, outputDir, extractByMesh).catch((error) => {
    console.error('Error extracting models:', error);
    process.exit(1);
});

export { extractModels };

