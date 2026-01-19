import { GoogleGenAI } from "@google/genai";
import { getOptimalResolution, calculateAspectRatio } from "../utils/aspect-ratio-mapper";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface PlaceholderResult {
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax]
  label: string;
  purpose: string;
  shadow_angle?: number;
  light_intensity?: string;
}

export interface StyleAsset {
  filePath: string;
  imageData: string; // base64 encoded
  mimeType: string;
  label?: string;
}

export interface SubjectAsset {
  id: string;
  label: string;
  aspectRatio?: number; // width/height
  imageData?: string; // base64 encoded image (for AI to see actual subject)
  mimeType?: string;
}

export interface GeneratePlaceholdersOptions {
  projectMetadata: {
    platform?: string;
    theme?: string;
    width?: number;
    height?: number;
    unit?: string;
    description?: string;
    lightingDirection?: string;
    primaryFont?: string;
    secondaryFont?: string;
  };
  styleAssets?: StyleAsset[];
  layoutAssets?: StyleAsset[];
  subjectAssets: SubjectAsset[];
  assets: Array<{
    id: string;
    label: string;
    intent?: string;
  }>;
}

export interface GeneratePlaceholdersResult {
  success: boolean;
  placeholders?: PlaceholderResult[];
  blueprintImage?: Buffer;
  aiResolution?: { width: number; height: number };
  error?: string;
}

/**
 * Generate placeholders using Gemini AI with Design-First approach
 * Pass 1: Context Assembly (done in API route)
 * Pass 2: Multimodal generation with blueprint image + placeholder JSON
 */
export async function generatePlaceholders(
  options: GeneratePlaceholdersOptions
): Promise<GeneratePlaceholdersResult> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set in environment variables");
    }

    const { projectMetadata, styleAssets, layoutAssets, subjectAssets, assets } = options;

    // Validate required fields
    if (!projectMetadata.width || !projectMetadata.height) {
      throw new Error("Project dimensions are required");
    }

    if (!assets || assets.length === 0) {
      throw new Error("At least one asset is required");
    }

    // Determine optimal AI resolution based on aspect ratio
    const aspectRatio = calculateAspectRatio(
      projectMetadata.width,
      projectMetadata.height
    );
    const aiResolution = getOptimalResolution(aspectRatio);

    // Build the design prompt
    const platform = projectMetadata.platform || "social media";
    const theme = projectMetadata.theme || "modern";
    const description = projectMetadata.description || "";
    const lightingDirection = projectMetadata.lightingDirection || "front";
    
    // Add variation seed to ensure different designs on regeneration
    const variationSeed = Math.random().toString(36).substring(7);

    // Build subject descriptions
    const subjectDescriptions = subjectAssets
      .map((sa) => sa.label)
      .join(", ");
    
    // Build aspect ratio constraints
    const aspectRatioConstraints = subjectAssets
      .filter((sa) => sa.aspectRatio)
      .map((sa) => `${sa.label}: ${sa.aspectRatio!.toFixed(2)}`)
      .join(", ");
    
    // Build asset label mapping for AI to use exact labels
    const assetLabelList = assets.map((a, index) => `${index + 1}. "${a.label}" (${a.intent || 'subject'})`).join('\n');

    // Build multimodal contents array
    const contents: any[] = [];

    // CRITICAL: Add text instruction FIRST to set context before showing images
    // This helps the AI understand what to do with the images before it sees them
    const hasStyleAssets = styleAssets && styleAssets.length > 0;
    const hasLayoutAssets = layoutAssets && layoutAssets.length > 0;
    
    if (hasStyleAssets || hasLayoutAssets) {
      let preInstruction = `⚠️ CRITICAL INSTRUCTION - READ THIS BEFORE VIEWING THE REFERENCE IMAGES:

You are about to see reference images. These images are for EXTRACTION ONLY, NOT for copying.

ABSOLUTE RULES:
1. DO NOT copy ANY text, words, numbers, or written content from these images
2. DO NOT copy ANY subjects, people, objects, or specific elements
3. DO NOT copy ANY logos, symbols, or graphics
4. DO NOT replicate the design - create a completely NEW design

WHAT TO EXTRACT:`;

      if (hasStyleAssets) {
        preInstruction += `\n- From style reference images: Extract ONLY the color palette (just the colors, nothing else)`;
      }
      if (hasLayoutAssets) {
        preInstruction += `\n- From layout reference images: Extract ONLY the spatial arrangement (just the positioning, nothing else)`;
      }

      preInstruction += `\n\nAfter viewing the images, you will create a COMPLETELY NEW design using only the extracted colors and layout patterns. DO NOT copy any content.`;

      contents.push({ text: preInstruction });
    }

    // Add style assets as images if available (ONLY for color palette)
    if (styleAssets && styleAssets.length > 0) {
      for (const styleAsset of styleAssets) {
        contents.push({
          inlineData: {
            mimeType: styleAsset.mimeType,
            data: styleAsset.imageData,
          },
        });
      }
    }

    // Add layout assets as images if available (ONLY for arrangement)
    if (layoutAssets && layoutAssets.length > 0) {
      for (const layoutAsset of layoutAssets) {
        contents.push({
          inlineData: {
            mimeType: layoutAsset.mimeType,
            data: layoutAsset.imageData,
          },
        });
      }
    }

    // Add subject images so AI can see what they look like for intelligent positioning
    const subjectImages = subjectAssets.filter(sa => sa.imageData && sa.mimeType);
    if (subjectImages.length > 0) {
      // Add instruction before showing subject images
      contents.push({
        text: `\n\n📸 SUBJECT ASSETS - INTELLIGENT POSITIONING ANALYSIS:

You are about to see the actual subject images (with transparent backgrounds). These are the subjects that will be placed in the design.

CRITICAL POSITIONING REQUIREMENTS:
1. Analyze each subject image to understand its shape, size, and visual characteristics
2. Position placeholders where subjects will be:
   - VISIBLE: Not obscured by background elements, text, or other subjects
   - CLEAR: Subjects should stand out clearly against the background
   - PROPERLY SIZED: Placeholder size should match the subject's proportions
   - WELL-LIT: Position where lighting will make subjects look good
   - COMPOSITIONALLY SOUND: Follow design principles (rule of thirds, visual balance, etc.)
3. Ensure subjects don't overlap with each other or important design elements
4. Consider the subject's aspect ratio when determining placeholder dimensions
5. Place subjects where they'll have good contrast with the background colors

After viewing the subject images, you will create placeholders that ensure each subject will be clearly visible and well-positioned in the final design.`
      });
      
      // Add subject images
      for (const subjectAsset of subjectImages) {
        contents.push({
          inlineData: {
            mimeType: subjectAsset.mimeType!,
            data: subjectAsset.imageData!,
          },
        });
      }
    }

    // Build the prompt with strict role-based rules
    let designPrompt = "";
    
    if (hasStyleAssets || hasLayoutAssets) {
      const styleLabels = hasStyleAssets ? styleAssets.map((sa) => sa.label || "style reference").join(", ") : "";
      const layoutLabels = hasLayoutAssets ? layoutAssets.map((la) => la.label || "layout reference").join(", ") : "";
      
      // START WITH ABSOLUTE PROHIBITION - Most important rule first
      designPrompt = `⚠️⚠️⚠️ CRITICAL REMINDER AFTER VIEWING REFERENCE IMAGES ⚠️⚠️⚠️

You just viewed reference images. REMEMBER:
- Those images contained TEXT, SUBJECTS, and CONTENT
- YOU MUST IGNORE ALL OF THAT
- DO NOT copy any text, subjects, or content you saw
- ONLY extract the colors and layout patterns

IMPORTANT: Create a UNIQUE and DIFFERENT design this time. Vary the composition, element placement, and visual arrangement to ensure this is a fresh, new design (variation: ${variationSeed}).

ABSOLUTE PROHIBITION - YOU MUST IGNORE ALL CONTENT IN REFERENCE IMAGES:
❌ DO NOT copy ANY text, words, numbers, labels, or written content (even if you saw text like "SUNDAY SERVICE", "Prophet Uebert Angel", dates, times, etc.)
❌ DO NOT copy ANY subjects, people, objects, or specific elements (even if you saw a person, logo, or object)
❌ DO NOT copy ANY logos, brand marks, symbols, or identifiable graphics
❌ DO NOT copy ANY typography, fonts, or text styling
❌ DO NOT replicate the actual design - only extract abstract patterns

YOU MUST CREATE A BRAND NEW DESIGN FROM SCRATCH using only:
✅ Colors (from style assets) - just the color values like #8B5CF6 (purple), #FCD34D (yellow), nothing else
✅ Layout patterns (from layout assets) - just the spatial arrangement like "subject left, text center", nothing else

🎨 PRIMARY TASK: Generate a visual design image - a professional ${platform} design background based on this brand theme "${theme}".

CRITICAL: This is an IMAGE GENERATION task. You MUST create and output a visual design image showing:
- The color palette extracted from style references
- The layout/arrangement patterns extracted from layout references  
- A complete, professional design background
- Empty spaces for subjects (with proper lighting)

REMEMBER: The reference images you just saw are examples of what NOT to copy. Extract only colors and layout, then create something completely new.`;
      
      if (hasStyleAssets) {
        designPrompt += `\n\n🎨 STYLE ASSETS [${styleLabels}] - COLOR PALETTE EXTRACTION ONLY:

WHAT TO EXTRACT:
✅ ONLY the color palette - identify the specific color values (e.g., #FF5733, rgb(255, 87, 51))
✅ ONLY the general color scheme (e.g., "warm oranges and blues", "cool purples and greens")

WHAT TO IGNORE (DO NOT EXTRACT):
❌ ANY text, words, numbers, or written content visible in the image
❌ ANY subjects, people, objects, or specific elements
❌ ANY logos, brand marks, or symbols
❌ ANY typography, fonts, or text styling
❌ ANY layout, arrangement, or positioning (that's for layout assets)
❌ ANY content whatsoever - ONLY extract the colors

PROCESS:
1. Look at the style reference images
2. Identify ONLY the colors used (e.g., purple #8B5CF6, yellow #FCD34D, white #FFFFFF)
3. Create a COMPLETELY NEW design using ONLY those colors
4. DO NOT copy anything else from the reference images`;
      }
      
      if (hasLayoutAssets) {
        designPrompt += `\n\n📐 LAYOUT ASSETS [${layoutLabels}] - ARRANGEMENT PATTERNS ONLY:

WHAT TO EXTRACT:
✅ ONLY the spatial arrangement - where elements are positioned (e.g., "subject on left, text in center")
✅ ONLY the composition patterns - how space is divided (e.g., "rule of thirds", "centered layout")
✅ ONLY the positioning relationships - relative placement of elements

WHAT TO IGNORE (DO NOT EXTRACT):
❌ ANY text, words, numbers, or written content visible in the image
❌ ANY subjects, people, objects, or specific elements
❌ ANY logos, brand marks, or symbols
❌ ANY colors, color palette, or color scheme (that's for style assets)
❌ ANY typography, fonts, or text styling
❌ ANY content whatsoever - ONLY extract the arrangement pattern

PROCESS:
1. Look at the layout reference images
2. Identify ONLY the spatial arrangement (e.g., "main element left, text center-right, date top-right")
3. Create a COMPLETELY NEW design using ONLY that arrangement pattern
4. DO NOT copy anything else from the reference images`;
      }
      
      designPrompt += `\n\n🚫 FINAL REMINDER - YOU ARE CREATING A NEW DESIGN:

The reference images are for INSPIRATION ONLY:
- Style images → Extract ONLY colors, then create new design with those colors
- Layout images → Extract ONLY arrangement, then create new design with that arrangement

EXPLICIT EXAMPLES OF WHAT NOT TO COPY:
❌ If reference shows "SUNDAY SERVICE" → DO NOT include "SUNDAY SERVICE" or any similar text
❌ If reference shows "Prophet Uebert Angel" → DO NOT include that name or any names
❌ If reference shows a person → DO NOT include that person or any person
❌ If reference shows a date like "31 JANUARY" → DO NOT include dates or numbers
❌ If reference shows a location like "Heroes Stadium" → DO NOT include locations or place names
❌ If reference shows any text at all → DO NOT include ANY text (unless explicitly mentioned in project description)

YOU MUST NOT:
- Copy any text, words, or written content (even if it looks good in the reference)
- Copy any subjects, people, or objects (even if they're well-positioned)
- Copy any logos, symbols, or graphics (even if they match the theme)
- Replicate the actual design from the references (even if it's well-designed)

YOU MUST:
- Create a completely original design with NO copied content
- Use only the extracted colors (just the color values, nothing else)
- Use only the extracted arrangement patterns (just the positioning, nothing else)
- Generate new content that matches the theme "${theme}" but is YOUR OWN creation

DO NOT include ${subjectDescriptions} in the image, but leave perfectly lit, empty spaces for ${subjectDescriptions}. The lighting should match a subject coming from ${lightingDirection}.`;

      if (subjectImages.length > 0) {
        designPrompt += `\n\nINTELLIGENT POSITIONING - You have seen the actual subject images above. Use this information to:
- Position placeholders where subjects will be clearly visible and stand out
- Ensure proper sizing based on each subject's actual dimensions and aspect ratio
- Avoid placing subjects where they'll be obscured or blend into the background
- Create optimal visual composition considering each subject's shape and characteristics
- Ensure subjects have good contrast with the background colors you're using`;
      }

      designPrompt += `\n\nFINAL CHECK: Before generating, ask yourself: "Am I copying any text, subjects, or content from the reference images?" If yes, STOP and create something completely new instead.`;
    } else {
      // Fallback: generate style from theme text
      designPrompt = `🎨 IMAGE GENERATION TASK: Create a ${theme} style background image for ${platform} without any subjects. Leave perfectly lit, empty spaces for ${subjectDescriptions} with lighting coming from ${lightingDirection}.

CRITICAL: You MUST generate a visual design image. This is an image generation task - create the actual design background showing colors, layout, and composition.

IMPORTANT: Create a UNIQUE and DIFFERENT design this time. Vary the composition, element placement, and visual arrangement to ensure this is a fresh, new design (variation: ${variationSeed}).`;
      
      if (subjectImages.length > 0) {
        designPrompt += `\n\nINTELLIGENT POSITIONING - You have seen the actual subject images above. Use this information to:
- Position placeholders where subjects will be clearly visible and stand out
- Ensure proper sizing based on each subject's actual dimensions and aspect ratio
- Avoid placing subjects where they'll be obscured or blend into the background
- Create optimal visual composition considering each subject's shape and characteristics
- Ensure subjects have good contrast with the background colors`;
      }
    }

    designPrompt += `\n\nWorking canvas size: ${aiResolution.width} × ${aiResolution.height} pixels (normalized to 1000×1000 coordinate system).`;
    designPrompt += `\nTarget aspect ratio: ${aspectRatio}.`;
    if (description) {
      designPrompt += `\nProject description: ${description}`;
    }
    if (aspectRatioConstraints) {
      designPrompt += `\n\nSubject placeholders must maintain these aspect ratios: ${aspectRatioConstraints}`;
    }

    // Add font information to prompt
    if (projectMetadata.primaryFont && projectMetadata.secondaryFont) {
      designPrompt += `\n\nTYPOGRAPHY REQUIREMENTS:
- Primary font: ${projectMetadata.primaryFont}
- Secondary font: ${projectMetadata.secondaryFont}
- Use these exact fonts for any text elements in the design`;
    }

    // Add strict text rules
    const hasExplicitText = projectMetadata.description && 
      /text|title|heading|slogan|copy/i.test(projectMetadata.description);
    if (!hasExplicitText) {
      designPrompt += `\n\nCRITICAL TEXT RULE: DO NOT add ANY text, labels, numbers, or written content to the blueprint. The design must be completely text-free.`;
    } else {
      designPrompt += `\n\nTEXT RULE: Only include text that is explicitly mentioned in the project description. Do not add any other text, labels, or numbers.`;
    }

    designPrompt += `\n\nCRITICAL: You MUST generate a visual design image. Create the actual design background image showing the layout, colors, and composition. This is a visual design task - you must output an image.

After creating the background design image, output ONLY a JSON array of placeholders. Do NOT include any explanatory text before or after the JSON. Start your response directly with the opening bracket [.

IMPORTANT - Use EXACT asset labels for placeholder labels:
${assetLabelList}

Each placeholder entry must contain:
1. "box_2d": The 2D bounding box [ymin, xmin, ymax, xmax] normalized to 1000.
2. "label": Use the EXACT asset label from the list above (e.g., "Ref 1", "Ref 2", etc.). Do NOT use generic labels like "subject_placeholder".
3. "purpose": Why this region was chosen (e.g., "Main focus point, rule of thirds").
4. "shadow_angle": Optional. The angle of shadow direction in degrees (0-360).
5. "light_intensity": Optional. The light intensity level ("soft", "medium", "hard").

CRITICAL: 
- Use the EXACT asset labels from the list above for the "label" field
- Return ONLY the JSON array, no markdown, no code blocks, no explanations, no text before or after
- Start with [ and end with ]`;

    contents.push({ text: designPrompt });

    // Call Gemini API with multimodal input
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: contents,
      config: {
        responseModalities: ["IMAGE", "TEXT"],
      },
    });

    // Extract response parts
    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No response from Gemini API");
    }

    const candidate = response.candidates[0];
    if (!candidate?.content?.parts) {
      throw new Error("Invalid response structure from Gemini API");
    }

    let blueprintImage: Buffer | undefined;
    let responseText = "";

    // Loop through parts to extract image and text
    console.log(`Placeholder Service: Processing ${candidate.content.parts.length} response parts`);
    for (let i = 0; i < candidate.content.parts.length; i++) {
      const part = candidate.content.parts[i];
      console.log(`Placeholder Service: Part ${i} type: ${part.inlineData ? 'image' : part.text ? 'text' : 'unknown'}`);
      
      if (part.inlineData?.data) {
        // Extract blueprint image
        blueprintImage = Buffer.from(part.inlineData.data, "base64");
        console.log(`Success: Blueprint image received from Gemini 2.5 Flash Image (${blueprintImage.length} bytes).`);
      } else if (part.text) {
        responseText += part.text;
        console.log(`Placeholder Service: Text part received (${part.text.length} chars)`);
      }
    }
    
    console.log(`Placeholder Service: Final state - blueprintImage: ${blueprintImage ? `${blueprintImage.length} bytes` : 'none'}, responseText: ${responseText ? `${responseText.length} chars` : 'none'}`);

    // If no image part but we have text, fallback to text-only (backward compatibility)
    if (!blueprintImage && responseText) {
      console.warn("No blueprint image received, falling back to text-only generation");
    }

    // If no text response, try to extract from image metadata or use defaults
    if (!responseText && blueprintImage) {
      console.warn("No text response received, placeholders will need to be inferred");
      // Return empty placeholders - API route can handle this
      return {
        success: true,
        placeholders: [],
        blueprintImage,
        aiResolution,
      };
    }

    if (!responseText && !blueprintImage) {
      throw new Error("Empty response from Gemini API");
    }

    // Extract JSON from response (handle markdown code blocks and explanatory text)
    let jsonStr = responseText.trim();
    
    // Remove markdown code blocks if present
    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }
    
    // If JSON parsing fails, try to extract JSON array from text
    // Look for the first occurrence of a JSON array pattern
    let placeholders: PlaceholderResult[];
    try {
      placeholders = JSON.parse(jsonStr);
    } catch (parseError) {
      // Try to find JSON array in the text (might be preceded by explanatory text)
      const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        try {
          placeholders = JSON.parse(arrayMatch[0]);
          console.log("Successfully extracted JSON array from text response");
        } catch (arrayParseError) {
          console.error("JSON Parse Error (array extraction):", arrayParseError);
          console.error("Response text:", responseText);
          // If we have a blueprint but no valid JSON, return blueprint with empty placeholders
          if (blueprintImage) {
            return {
              success: true,
              placeholders: [],
              blueprintImage,
              aiResolution,
            };
          }
          throw new Error(`Failed to parse JSON array: ${arrayParseError}`);
        }
      } else {
        console.error("JSON Parse Error:", parseError);
        console.error("Response text:", responseText);
        // If we have a blueprint but no valid JSON, return blueprint with empty placeholders
        if (blueprintImage) {
          return {
            success: true,
            placeholders: [],
            blueprintImage,
            aiResolution,
          };
        }
        throw new Error(`Failed to parse JSON response: ${parseError}`);
      }
    }

    // Validate placeholders array
    if (!Array.isArray(placeholders)) {
      if (blueprintImage) {
        // Return blueprint even if placeholders are invalid
        return {
          success: true,
          placeholders: [],
          blueprintImage,
          aiResolution,
        };
      }
      throw new Error("Response is not an array");
    }

    // Validate each placeholder
    const validatedPlaceholders = placeholders
      .filter((p) => {
        return (
          p &&
          Array.isArray(p.box_2d) &&
          p.box_2d.length === 4 &&
          typeof p.label === "string" &&
          typeof p.purpose === "string"
        );
      })
      .map((p) => ({
        box_2d: p.box_2d as [number, number, number, number],
        label: p.label as string,
        purpose: p.purpose as string,
        shadow_angle: typeof p.shadow_angle === "number" ? p.shadow_angle : undefined,
        light_intensity: typeof p.light_intensity === "string" ? p.light_intensity : undefined,
      }));

    return {
      success: true,
      placeholders: validatedPlaceholders,
      blueprintImage,
      aiResolution,
    };
  } catch (error: any) {
    console.error("Placeholder Generation Failed:", error);
    return {
      success: false,
      error: error.message || "Failed to generate placeholders",
    };
  }
}
