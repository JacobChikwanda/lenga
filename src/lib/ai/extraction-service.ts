import { GoogleGenAI } from "@google/genai";
import { mkdir, writeFile } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

// Initialize the 2026 Unified SDK
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const UPLOADS_DIR = join(process.cwd(), "uploads");

async function ensureUploadsDir() {
  if (!existsSync(UPLOADS_DIR)) {
    await mkdir(UPLOADS_DIR, { recursive: true });
  }
}

export interface ExtractSubjectResult {
  success: boolean;
  filePath?: string;
  aiSummary?: string;
  error?: string;
}

/**
 * Performs Native Background Removal using Gemini 2.5 Flash Image (Nano Banana)
 */
export async function extractSubject(
  imageBuffer: Buffer,
  mimeType: string,
  description: string,
): Promise<ExtractSubjectResult> {
  try {
    await ensureUploadsDir();

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing in environment variables.");
    }

    // 2. Multimodal prompt for Native Editing
    const contents = [
      {
        text:
          `Role: Precise Image Segmenter. Task: Identify the ${description} in this photo. 
               Extract it perfectly, maintaining its original pixels and lighting, 
               and place it on a transparent background. Output ONLY the resulting PNG binary data.`,
      },
      {
        inlineData: {
          mimeType: mimeType,
          data: imageBuffer.toString("base64"),
        },
      },
    ];

    // 3. Call Native Model
    // FIXED: generateContent returns the response directly. No '.response' property needed.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: contents,
      config: {
        // Required in 2026 to ensure the model outputs an image part
        responseModalities: ["IMAGE", "TEXT"],
      },
    });

    let processedImageBuffer: Buffer | null = null;
    let aiSummary = "";

    // 4. FIXED: TypeScript Type-Safe Extraction
    // We check part.inlineData?.data specifically to avoid the Buffer.from(undefined) error
    const candidates = response.candidates || [];
    if (candidates.length > 0) {
      const parts = candidates[0].content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          // Successfully captured the binary image data
          processedImageBuffer = Buffer.from(part.inlineData.data, "base64");
          console.log("Success: Image received natively from Gemini 2.5.");
        } else if (part.text) {
          aiSummary = part.text;
        }
      }
    }

    // 5. Native Verification
    if (!processedImageBuffer) {
      throw new Error(
        "Gemini returned a text response but failed to output image bytes.",
      );
    }

    // 6. Save the final native result
    const fileName = `native_extracted_${uuidv4()}.png`;
    const filePath = join(UPLOADS_DIR, fileName);
    await writeFile(filePath, processedImageBuffer);

    return {
      success: true,
      filePath: `/uploads/${fileName}`,
      aiSummary: aiSummary ||
        `Natively extracted ${description} via Gemini 2.5 Flash Image.`,
    };
  } catch (error: any) {
    console.error("Native Extraction Logic Failed:", error);
    return {
      success: false,
      error: error.message || "Native extraction failed.",
    };
  }
}

/**
 * Restored Helper for buffer handling
 */
export async function saveProcessedImageBuffer(
  buffer: Buffer,
): Promise<string> {
  await ensureUploadsDir();
  const fileName = `buffer_save_${uuidv4()}.png`;
  const filePath = join(UPLOADS_DIR, fileName);
  await writeFile(filePath, buffer);
  return `/uploads/${fileName}`;
}
