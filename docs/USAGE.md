# Detailed Usage Guide

## Table of Contents

1. [Installation](#installation)
2. [Web Tool Usage](#web-tool-usage)
3. [CLI Tool Usage](#cli-tool-usage)
4. [Options Explained](#options-explained)
5. [Examples](#examples)
6. [Best Practices](#best-practices)

## Installation

### Web Tool

No installation needed! Just open `tools/extract_glb_models.html` in your browser.

### CLI Tool

```bash
# Install Node.js dependencies
npm install

# Verify installation
node --version  # Should be v14+ 
npm --version
```

## Web Tool Usage

### Step-by-Step

1. **Open the Tool**
   - Navigate to `tools/extract_glb_models.html`
   - Open in Chrome, Firefox, Edge, or Safari

2. **Select GLB File**
   - Click "Select GLB Collection File"
   - Choose your GLB collection file
   - Button becomes enabled

3. **Configure Options**

   **Clean Topology**
   - ✓ Checked: Merge duplicate vertices
   - Threshold: Distance for merging (default: 0.0001)
   - Use when: Mesh has duplicate vertices or artifacts

   **Split by Islands**
   - ✓ Checked: Separate disconnected parts
   - Use when: GLB contains multiple separate objects

   **Name Pattern**
   - Optional: Enter comma-separated patterns
   - Example: `tree, car, building`
   - Auto-merges models matching patterns

   **Dry Run**
   - ✓ Checked: Preview only, no files exported
   - Use for: Testing patterns before extraction

4. **Extract**
   - Click "Extract Models"
   - Watch console for progress
   - Files download automatically

### Console Output

The tool provides detailed logging:
- Model count and names
- Merge groups (if patterns used)
- Export progress
- File sizes and export times

## CLI Tool Usage

### Basic Usage

```bash
npm run extract <input.glb> [output-dir]
```

### Arguments

- `input.glb`: Path to GLB collection file (required)
- `output-dir`: Output directory (optional, defaults to current directory)

### Examples

```bash
# Extract to current directory
npm run extract models.glb

# Extract to specific directory
npm run extract models.glb ./extracted

# Extract with full path
npm run extract /path/to/models.glb /path/to/output
```

### CLI Limitations

The CLI version (`extract_glb_models.js`) currently has fewer features than the web version:
- No topology cleaning options
- No island splitting
- No name pattern merging
- Basic extraction only

**Recommendation**: Use the web tool for full feature set.

## Options Explained

### Clean Topology

**What it does**: Merges vertices that are very close together

**When to use**:
- Models have duplicate vertices
- Mesh topology has artifacts
- Preparing for island detection

**Merge Threshold**:
- Default: `0.0001` units
- Smaller = stricter (only very close vertices merge)
- Larger = more aggressive merging

**Example Values**:
- `0.00001`: Very strict (only exact duplicates)
- `0.0001`: Default (good for most cases)
- `0.001`: Aggressive (may merge intentional details)

### Split by Islands

**What it does**: Separates disconnected geometry parts

**When to use**:
- GLB contains multiple separate objects
- Want individual files for each part
- Objects are not connected

**How it works**:
1. Analyzes vertex connectivity
2. Finds disconnected components
3. Creates separate file for each island
4. Names with `_part_N` suffix

**Example**:
- Input: GLB with 3 separate trees
- Output: `tree_part_1.glb`, `tree_part_2.glb`, `tree_part_3.glb`

### Name Pattern Merging

**What it does**: Groups models by name patterns and merges them

**Pattern Format**:
- Comma-separated list
- Case-insensitive matching
- Matches if name contains pattern

**Pattern Examples**:
- `tree` → matches "big_tree", "tree_01", "treehouse"
- `tree, car` → creates 2 groups
- `tree, car, building` → creates 3 groups

**Matching Rules**:
- Partial match: "tree" matches "big_tree"
- Case insensitive: "Tree" matches "tree"
- First match wins: If model matches multiple patterns, uses first

**Output**:
- Merged models named after pattern
- Example: `tree.glb` contains all tree models

**Non-matching Models**:
- Exported individually
- Not merged with anything

### Dry Run Mode

**What it does**: Shows what would happen without exporting

**Output**:
- Console shows all models
- Lists merge groups
- Shows file names that would be created
- No files downloaded

**Use cases**:
- Testing patterns
- Verifying extraction logic
- Checking model counts
- Debugging issues

## Examples

### Example 1: Simple Extraction

**Goal**: Extract all meshes from a collection

**Steps**:
1. Open web tool
2. Select `vehicles.glb`
3. Leave all options default
4. Click Extract

**Result**: Individual GLB files for each mesh

### Example 2: Clean and Split

**Goal**: Clean topology and separate islands

**Steps**:
1. Check "Clean mesh topology"
2. Check "Split by geometry islands"
3. Extract

**Result**: Cleaned, separated models

### Example 3: Merge by Pattern

**Goal**: Merge trees and cars separately

**Input Models**:
- `oak_tree.glb`
- `pine_tree.glb`
- `red_car.glb`
- `blue_car.glb`
- `building.glb`

**Pattern**: `tree, car`

**Result**:
- `tree.glb` (contains oak_tree + pine_tree)
- `car.glb` (contains red_car + blue_car)
- `building.glb` (individual, no match)

### Example 4: Dry Run Test

**Goal**: Test pattern before extraction

**Steps**:
1. Enter pattern: `tree, car`
2. Check "Dry run"
3. Click Extract
4. Review console output
5. Uncheck dry run
6. Extract for real

## Best Practices

### File Organization

1. **Keep collections separate**: Don't mix different model types
2. **Name consistently**: Use naming patterns for easy merging
3. **Test with dry run**: Always test patterns first

### Performance

1. **Large files**: May take time, watch console
2. **Many models**: Consider pattern merging to reduce file count
3. **Complex geometry**: Enable topology cleaning for better results

### Troubleshooting

1. **Check console**: Always check browser console for errors
2. **Start simple**: Test with basic options first
3. **Verify GLB**: Ensure input file is valid GLB format
4. **Pattern testing**: Use dry run to test patterns

### Common Workflows

**Workflow 1: Extract Everything**
- No options needed
- Just extract

**Workflow 2: Clean and Organize**
- Enable topology cleaning
- Use name patterns for grouping
- Extract

**Workflow 3: Separate Objects**
- Enable island splitting
- Extract

**Workflow 4: Merge Related Models**
- Enter name patterns
- Dry run first
- Extract

## Tips

- **Naming**: Use consistent naming in source files for better pattern matching
- **Batch processing**: Process multiple GLB files one at a time
- **Console logging**: Keep console open to monitor progress
- **File sizes**: Check exported file sizes to verify quality
- **Backup**: Keep original GLB files as backup

