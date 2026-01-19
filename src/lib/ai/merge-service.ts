import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface MergeSubjectResult {
  success: boolean;
  mergedImage?: Buffer;
  error?: string;
}

export interface MergeSubjectOptions {
  blueprintBuffer: Buffer;
  subjectBuffer: Buffer;
  placeholderCoords: { x: number; y: number; width: number; height: number };
  subjectDescription: string;
  shadowAngle?: number;
  lightIntensity?: string;
  lightingDirection?: string; // e.g., "front", "top", "back", "left", "right"
}

export async function mergeSubjectIntoPlaceholder(
  options: MergeSubjectOptions
): Promise<MergeSubjectResult> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing in environment variables.");
    }

    const {
      blueprintBuffer,
      subjectBuffer,
      subjectDescription,
      shadowAngle,
      lightIntensity,
      lightingDirection = "front",
    } = options;

    const shadowAngleText = shadowAngle !== undefined ? `${shadowAngle}°` : "calculated";
    const lightIntensityText = lightIntensity || "medium";
    
    const prompt = `Take the ${subjectDescription} from the second image and place it exactly into the placeholder region of the first image.

CRITICAL PRESERVATION RULES:
1. PRESERVE ALL TEXT: Do not modify, remove, or obscure any text, labels, numbers, or written content that exists in the blueprint. All text must remain exactly as it appears in the original blueprint.
2. PRESERVE ALL DESIGN ELEMENTS: Do not alter any design elements, logos, or visual content outside the placeholder region. Only modify the placeholder region itself.

🎨 LIGHT WRAPPING (RIM LIGHT):
1. Analyze the blueprint's dominant color palette (look for the most prominent colors like yellow, purple, blue, etc.)
2. Apply a subtle rim light to the subject's outline that reflects the dominant background color
3. If the background is bright yellow, the subject's edges should have a warm yellow rim light
4. If the background is purple, the subject's edges should have a purple/violet rim light
5. The rim light should be subtle (20-30% opacity) and only on the edges facing the background
6. This creates visual harmony and makes the subject feel integrated with the scene

📍 SPATIAL CONTEXT AWARENESS (CONTACT SHADOWS):
1. Lighting direction: ${lightingDirection}
2. Calculate a CONTACT SHADOW, not a generic drop shadow
3. Contact shadows are shadows that appear at the point where the subject touches the ground/surface
4. If lighting is from "top" (like in a stadium): The shadow should be directly beneath the subject's feet/base, not floating behind
5. If lighting is from "front": The shadow should extend slightly forward and downward from the base
6. If lighting is from "back": The shadow should extend forward from the base
7. The shadow should be soft and diffuse, with the darkest part at the contact point
8. Shadow angle: ${shadowAngleText}, Intensity: ${lightIntensityText}
9. The shadow must ground the subject - it should look like the subject is standing ON the surface, not floating above it

✨ EDGE FEATHERING (SOFT BLEND):
1. Apply a soft blend to the subject's alpha channel edges
2. Feather the edges of hair, clothing, and any fine details (2-3 pixel soft edge)
3. Avoid hard, sharp cutouts - create a natural transition between subject and background
4. Use a subtle gradient fade on the edges (especially hair and fabric)
5. The edges should blend seamlessly with the background texture

ADDITIONAL REQUIREMENTS:
- Color Matching: Subtly adjust the color temperature of the subject to match the global palette of the blueprint
- Consistency: Do not alter the subject's features or the background's design
- Natural Integration: The subject should look like it was photographed in this environment, not pasted in`;

    const contents = [
      { text: prompt },
      {
        inlineData: {
          mimeType: "image/png",
          data: blueprintBuffer.toString("base64"),
        },
      },
      {
        inlineData: {
          mimeType: "image/png",
          data: subjectBuffer.toString("base64"),
        },
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: contents,
      config: {
        responseModalities: ["IMAGE", "TEXT"],
      },
    });

    let mergedImageBuffer: Buffer | null = null;

    const candidates = response.candidates || [];
    if (candidates.length > 0) {
      const parts = candidates[0].content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          mergedImageBuffer = Buffer.from(part.inlineData.data, "base64");
          console.log("Success: Merged image received from Gemini 2.5.");
        }
      }
    }

    if (!mergedImageBuffer) {
      throw new Error(
        "Gemini returned a response but failed to output merged image bytes."
      );
    }

    // PASS 2: Edge Feathering Refinement
    // Perform a second pass to refine edges with soft blending
    console.log("Merge Service: Starting Pass 2 - Edge Feathering Refinement");
    
    try {
      const refinementPrompt = `This is a refinement pass for edge feathering. The image shows a subject that has been merged into a background.

EDGE FEATHERING REFINEMENT:
1. Analyze the alpha channel edges of the subject (hair, clothing, fine details)
2. Apply a soft blend/gradient fade to all edges (2-3 pixel soft edge)
3. Feather the edges to create a natural transition between subject and background
4. Pay special attention to:
   - Hair edges (should have soft, natural fade)
   - Clothing/fabric edges (should blend smoothly)
   - Any fine details that have hard cutouts
5. The edges should look natural and seamless - avoid any hard, pixelated edges
6. Maintain all other aspects of the image (colors, lighting, shadows, text, design elements)
7. Only refine the edges - do not alter the subject's appearance or the background

CRITICAL: Preserve all text, design elements, and the overall composition. Only refine edge blending.`;

      const refinementContents = [
        { text: refinementPrompt },
        {
          inlineData: {
            mimeType: "image/png",
            data: mergedImageBuffer.toString("base64"),
          },
        },
      ];

      const refinementResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: refinementContents,
        config: {
          responseModalities: ["IMAGE", "TEXT"],
        },
      });

      const refinementCandidates = refinementResponse.candidates || [];
      if (refinementCandidates.length > 0) {
        const refinementParts = refinementCandidates[0].content?.parts || [];
        for (const part of refinementParts) {
          if (part.inlineData?.data) {
            const refinedBuffer = Buffer.from(part.inlineData.data, "base64");
            console.log("Success: Edge-feathered image received from Pass 2.");
            return {
              success: true,
              mergedImage: refinedBuffer,
            };
          }
        }
      }
      
      // If Pass 2 didn't return an image, use Pass 1 result
      console.log("Merge Service: Pass 2 did not return image, using Pass 1 result");
      return {
        success: true,
        mergedImage: mergedImageBuffer,
      };
    } catch (refinementError: any) {
      // If Pass 2 fails, use Pass 1 result
      console.warn("Merge Service: Pass 2 edge feathering failed, using Pass 1 result:", refinementError.message);
      return {
        success: true,
        mergedImage: mergedImageBuffer,
      };
    }
  } catch (error: any) {
    console.error("Merge Logic Failed:", error);
    return {
      success: false,
      error: error.message || "Merge failed.",
    };
  }
}
