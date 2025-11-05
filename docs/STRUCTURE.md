# Project Structure

```
3D-Modells/                      # Root folder (contains models)
│
└── glb-extractor/               # Project folder
    │
    ├── README.md                # Main project documentation
    ├── package.json             # Node.js project configuration
    ├── package-lock.json        # Dependency lock file
    ├── .gitignore               # Git ignore rules
    │
    ├── tools/                   # Extraction tools
    │   ├── extract_glb_models.html # Web-based GUI tool (recommended)
    │   └── extract_glb_models.js   # Node.js CLI tool
    │
    ├── docs/                    # Documentation
    │   ├── USAGE.md             # Detailed usage guide
    │   └── STRUCTURE.md         # This file
    │
    └── node_modules/            # Dependencies (installed via npm)
```

## File Descriptions

### Root Files

- **README.md**: Quick start guide and feature overview
- **package.json**: Node.js project metadata and dependencies
- **package-lock.json**: Locked dependency versions
- **.gitignore**: Files to exclude from version control

### Tools Directory

- **extract_glb_models.html**: 
  - Standalone web application
  - No installation required
  - Full feature set: topology cleaning, island splitting, pattern merging
  - Open in browser to use

- **extract_glb_models.js**:
  - Node.js command-line tool
  - Requires `npm install`
  - Basic extraction features
  - Run with `npm run extract`

### Documentation

- **docs/USAGE.md**: Comprehensive usage guide with examples

### Models Directory (Optional)

Organize your 3D model files:
- **glb/**: GLB collection files ready for extraction
- **collections/**: Multi-model collections (already organized)
- **extracted/**: Output directory for extracted models

## Quick Links

- [Main README](../README.md) - Project overview
- [Usage Guide](USAGE.md) - Detailed instructions
- [Web Tool](../tools/extract_glb_models.html) - Open in browser
- [CLI Tool](../tools/extract_glb_models.js) - Node.js script

