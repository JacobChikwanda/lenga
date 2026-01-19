import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readAssetFile } from "@/features/studio/actions/assetActions";
import { extractSubject } from "@/lib/ai/extraction-service";
import sharp from "sharp";
import { join } from "path";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { assetId, projectId, filePath, force } = body;

    if (!assetId || !projectId) {
      return NextResponse.json(
        { success: false, error: "assetId and projectId are required" },
        { status: 400 }
      );
    }

    // Fetch the original asset from database
    // First try by ID (in case it's a database ID)
    let originalAsset = await prisma.asset.findFirst({
      where: {
        id: assetId,
        projectId: projectId,
      },
    });

    // If not found by ID, try to find by filePath (store IDs are temporary)
    if (!originalAsset && filePath) {
      originalAsset = await prisma.asset.findFirst({
        where: {
          filePath: filePath,
          projectId: projectId,
          assetType: "ORIGINAL",
        },
      });
    }

    // If still not found, return error with helpful message
    if (!originalAsset) {
      return NextResponse.json(
        { success: false, error: `Asset not found. Please ensure the asset has been saved to the database. Try saving the project in Step 2 first.` },
        { status: 404 }
      );
    }

    // Check if asset has the correct role (subject or extract_pixel_direct)
    const assetMetadata = originalAsset.metadata as any;
    const role = assetMetadata?.role || assetMetadata?.intent;
    
    if (role !== "subject" && role !== "extract_pixel_direct") {
      return NextResponse.json(
        { success: false, error: "Asset does not have a processable role (subject or extract_pixel_direct)" },
        { status: 400 }
      );
    }

    // Check if already processed
    const existingProcessed = await prisma.asset.findFirst({
      where: {
        parentId: originalAsset.id,
        assetType: "PROCESSED_NO_BG",
      },
    });

    // If force is true, delete existing processed asset
    if (existingProcessed && force) {
      await prisma.asset.delete({
        where: { id: existingProcessed.id },
      });
    } else if (existingProcessed && !force) {
      return NextResponse.json({
        success: true,
        processedAsset: existingProcessed,
        message: "Asset already processed",
      });
    }

    // Get project description for context
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { description: true },
    });

    const description = project?.description || assetMetadata?.label || "main subject";

    // Read the original asset file
    const fileResult = await readAssetFile(originalAsset.filePath);
    if (!fileResult.success || !fileResult.buffer) {
      return NextResponse.json(
        { success: false, error: fileResult.error || "Failed to read asset file" },
        { status: 500 }
      );
    }

    // Process the image through Gemini
    const extractionResult = await extractSubject(
      fileResult.buffer,
      originalAsset.mimeType,
      description
    );

    if (!extractionResult.success || !extractionResult.filePath) {
      return NextResponse.json(
        { success: false, error: extractionResult.error || "Failed to process image" },
        { status: 500 }
      );
    }

    // Get dimensions of processed image
    let width = originalAsset.width;
    let height = originalAsset.height;
    
    try {
      const fileName = extractionResult.filePath.replace('/uploads/', '');
      const filePath = join(process.cwd(), "uploads", fileName);
      const metadata = await sharp(filePath).metadata();
      if (metadata.width && metadata.height) {
        width = metadata.width;
        height = metadata.height;
      }
    } catch (error) {
      console.warn("Could not get processed image dimensions, using original:", error);
    }

    // Create new Asset record for processed version
    const processedAsset = await prisma.asset.create({
      data: {
        projectId: projectId,
        parentId: originalAsset.id, // Use the actual database ID
        assetType: "PROCESSED_NO_BG",
        filePath: extractionResult.filePath,
        width: width,
        height: height,
        mimeType: "image/png",
        metadata: {
          ai_summary: extractionResult.aiSummary || "Processed image with background removed",
          confidence: 0.95,
          role: role,
          label: assetMetadata?.label || "Processed",
        },
      },
    });

    return NextResponse.json({
      success: true,
      processedAsset,
    });
  } catch (error: any) {
    console.error("Failed to process asset:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
