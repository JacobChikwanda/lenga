# Step 4: Placeholder Calculation Documentation

## Overview

Step 4 (Placeholder Calculation) is where the AI generates a design blueprint by calculating optimal positions for your assets on the canvas. This step uses Google Gemini AI to analyze your project dimensions, assets, and design intent, then outputs bounding box coordinates that define where each asset should be placed in the final design.

## What Happens in Step 4

### User Flow

1. **User arrives at Step 4** after completing:
   - Step 1: Project Setup (dimensions, platform, fonts)
   - Step 2: Asset Setup (uploading and categorizing assets)
   - Step 3: Inspection View (processing assets with background removal)

2. **User clicks "Generate Placeholders"** button
   - The system analyzes the project's aspect ratio
   - Determines the optimal AI resolution (1290 tokens)
   - Sends a request to Gemini AI with design specifications

3. **AI generates placeholder coordinates**
   - Gemini returns a JSON array of bounding boxes
   - Each box is normalized to a 0-1000 coordinate system
   - Coordinates are converted to actual pixel positions
   - Placeholders are saved to the database

4. **Visualization appears**
   - Canvas shows the design blueprint with bounding boxes
   - Each box is labeled and color-coded
   - Thinking stream shows the AI's process
   - Placeholder list displays coordinates and purposes

## Technical Architecture

### Component Structure

```
PlaceholderCalculation.tsx (UI Component)
  ├── usePlaceholderGeneration.ts (State Management Hook)
  ├── ThinkingStream.tsx (Progress Display)
  └── SVG Canvas (Visualization)
```

### Service Layer

```
placeholder-service.ts (AI Integration)
  ├── aspect-ratio-mapper.ts (Resolution Optimization)
  └── coordinate-mapper.ts (Coordinate Conversion)
```

### API Layer

```
/api/projects/[id]/placeholders/generate (POST)
  └── /api/projects/[id]/placeholders (GET)
```

## How It Works

### 1. Aspect Ratio Optimization

Before generating placeholders, the system determines the optimal resolution for the AI model:

**Supported Aspect Ratios:**
- 1:1 → 1024×1024
- 2:3 → 832×1248
- 3:2 → 1248×832
- 3:4 → 864×1184
- 4:3 → 1184×864
- 4:5 → 896×1152
- 5:4 → 1152×896
- 9:16 → 768×1344
- 16:9 → 1344×768
- 21:9 → 1536×672

**Why?** Each resolution uses exactly 1290 tokens, ensuring consistent performance and cost.

**How it works:**
1. Calculate aspect ratio from project dimensions
2. Find closest match from the table above
3. Use that resolution for AI generation
4. Scale results back to actual canvas dimensions

### 2. AI Prompt Generation

The system builds a comprehensive prompt for Gemini:

```typescript
Generate a professional [platform] layout for a [theme] brand.
Working canvas size: [aiWidth] × [aiHeight] pixels (normalized to 1000×1000).
Target aspect ratio: [aspectRatio].

In this design, leave specific regions for:
- Asset 1 (subject)
- Asset 2 (reference)
...

Output a JSON array of placeholders where each entry contains:
1. "box_2d": [ymin, xmin, ymax, xmax] normalized to 1000
2. "label": The specific role (e.g., "subject_placeholder")
3. "purpose": Why this region was chosen
```

### 3. Coordinate Conversion Pipeline

The conversion happens in two steps:

**Step 1: Normalized → AI Resolution**
```
Normalized: [ymin, xmin, ymax, xmax] where values are 0-1000
↓
AI Resolution: Convert to pixels in AI's working space
  x = (xmin / 1000) * aiWidth
  y = (ymin / 1000) * aiHeight
  width = ((xmax - xmin) / 1000) * aiWidth
  height = ((ymax - ymin) / 1000) * aiHeight
```

**Step 2: AI Resolution → Actual Canvas**
```
AI Resolution: Pixel coordinates in AI's space
↓
Actual Canvas: Scale to your project dimensions
  x = aiX * (actualWidth / aiWidth)
  y = aiY * (actualHeight / aiHeight)
  width = aiWidth * (actualWidth / aiWidth)
  height = aiHeight * (actualHeight / aiHeight)
```

### 4. Database Storage

Each placeholder is saved with:
- **Position**: `x`, `y` (top-left corner in pixels)
- **Size**: `targetWidth`, `targetHeight` (in pixels)
- **Layer**: `zIndex` (for stacking order)
- **Link**: `assetId` (which asset this placeholder is for)

Additional metadata stored in Asset:
- `placeholderLabel`: Role identifier (e.g., "subject_placeholder")
- `placeholderPurpose`: AI's explanation
- `normalizedBox`: Original [ymin, xmin, ymax, xmax] for reference

## User Interface

### Canvas Visualization

The SVG canvas displays:
- **Grid Overlay**: Helps visualize spacing and alignment
- **Bounding Boxes**: Dashed blue rectangles showing placeholder positions
- **Labels**: Each box shows its role (subject, reference, etc.)
- **Scaling**: Automatically scales to fit the viewport while maintaining aspect ratio

### Thinking Stream

Shows kid-friendly progress messages:
1. "I'm drawing a blueprint for your new design! ✏️"
2. "Calculated the perfect spot for your assets... precisely! 📏"
3. "Putting down 'Reserved' signs so we know where everything goes. 🚩"

### Placeholder List

Displays all generated placeholders with:
- **Number**: Sequential order
- **Label**: Role identifier
- **Purpose**: AI's reasoning
- **Coordinates**: X, Y, Width, Height in pixels
- **Z-Index**: Layer order

## Data Flow

```
User clicks "Generate"
  ↓
Frontend: usePlaceholderGeneration hook
  ↓
API: POST /api/projects/[id]/placeholders/generate
  ↓
Backend: Fetch project & assets
  ↓
Service: generatePlaceholders()
  ├── Calculate aspect ratio
  ├── Get optimal AI resolution
  ├── Build prompt
  └── Call Gemini API
  ↓
Gemini: Returns JSON array
  ↓
Service: Parse and validate JSON
  ↓
Backend: Convert coordinates
  ├── Normalized → AI Resolution
  └── AI Resolution → Actual Canvas
  ↓
Database: Save placeholders
  ↓
Response: Return placeholders + thinking messages
  ↓
Frontend: Update UI
  ├── Display on canvas
  ├── Show in list
  └── Update thinking stream
```

## Error Handling

### Common Issues

1. **No Dimensions**
   - Error: "Project dimensions are required"
   - Solution: Complete Step 1 (Project Setup)

2. **No Assets**
   - Error: "No assets found"
   - Solution: Upload assets in Step 2

3. **Gemini API Failure**
   - Error: Shows in thinking stream
   - Solution: Check API key, retry generation

4. **Invalid JSON Response**
   - Error: "Failed to parse JSON"
   - Solution: System logs the response for debugging

5. **Coordinate Out of Bounds**
   - Auto-fix: Coordinates are clamped to canvas bounds
   - No user action needed

## API Endpoints

### Generate Placeholders

**POST** `/api/projects/[id]/placeholders/generate`

**Request:** None (uses project ID from URL)

**Response:**
```json
{
  "success": true,
  "placeholders": [
    {
      "id": "uuid",
      "assetId": "uuid",
      "x": 100.5,
      "y": 200.3,
      "targetWidth": 300.0,
      "targetHeight": 400.0,
      "zIndex": 0,
      "label": "subject_placeholder",
      "purpose": "Main focus point, rule of thirds"
    }
  ],
  "thinking": [
    "I'm drawing a blueprint for your new design! ✏️",
    "Calculated the perfect spot for your assets... precisely! 📏",
    "Putting down 'Reserved' signs so we know where everything goes. 🚩"
  ]
}
```

### Get Placeholders

**GET** `/api/projects/[id]/placeholders`

**Response:**
```json
{
  "success": true,
  "placeholders": [...]
}
```

## Files Involved

### Core Services
- `src/lib/ai/placeholder-service.ts` - Gemini AI integration
- `src/lib/utils/aspect-ratio-mapper.ts` - Resolution optimization
- `src/lib/utils/coordinate-mapper.ts` - Coordinate conversion

### API Routes
- `src/app/api/projects/[id]/placeholders/generate/route.ts` - Generation endpoint
- `src/app/api/projects/[id]/placeholders/route.ts` - Fetch endpoint

### UI Components
- `src/features/studio/components/steps/PlaceholderCalculation.tsx` - Main component
- `src/features/studio/components/ThinkingStream.tsx` - Progress display
- `src/features/studio/hooks/usePlaceholderGeneration.ts` - State management

## Best Practices

### For Users

1. **Complete Previous Steps First**
   - Ensure dimensions are set in Step 1
   - Upload all assets in Step 2
   - Process assets in Step 3 (optional but recommended)

2. **Review Generated Placeholders**
   - Check the canvas visualization
   - Read the "purpose" explanations
   - Verify coordinates make sense

3. **Regenerate if Needed**
   - Click "Generate Placeholders" again to get new positions
   - Previous placeholders are automatically deleted

### For Developers

1. **Aspect Ratio Handling**
   - Always use `getOptimalResolution()` before calling AI
   - Store both AI resolution and actual dimensions

2. **Coordinate Validation**
   - Always clamp coordinates to canvas bounds
   - Validate normalized coordinates are 0-1000

3. **Error Recovery**
   - Provide clear error messages
   - Allow retry without losing progress
   - Log API responses for debugging

## Future Enhancements

Potential improvements:
- Manual placeholder editing
- Drag-and-drop repositioning
- Multiple layout options
- Preview with actual assets
- Export placeholder data as JSON

## Troubleshooting

### Placeholders not appearing
- Check browser console for errors
- Verify project has dimensions
- Ensure assets are uploaded
- Check Gemini API key is set

### Coordinates seem wrong
- Verify aspect ratio calculation
- Check coordinate conversion math
- Ensure canvas dimensions match project dimensions

### AI returns invalid JSON
- Check prompt format
- Verify Gemini API response structure
- Review error logs for details
