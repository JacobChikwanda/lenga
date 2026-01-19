import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getProjectMetadata } from "@/lib/metadata-helpers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Fetch project with assets
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        assets: {
          include: {
            placeholders: true,
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    // Query placeholders directly for this project's assets
    const assetIds = project.assets.map((a) => a.id);
    
    if (assetIds.length === 0) {
      console.log(`GET /api/projects/${id}/placeholders - No assets found, returning empty placeholders`);
      return NextResponse.json({
        success: true,
        placeholders: [],
        blueprintPath: null,
      });
    }
    
    const allPlaceholdersFromDB = await prisma.placeholder.findMany({
      where: {
        assetId: { in: assetIds },
      },
      orderBy: {
        zIndex: 'asc',
      },
    });

    // Map placeholders to their asset metadata
    const allPlaceholders = allPlaceholdersFromDB.map((placeholder) => {
      // Find the asset that this placeholder references
      const referencedAsset = project.assets.find((a) => a.id === placeholder.assetId);
      const assetMetadata = referencedAsset?.metadata as any || {};
      
      return {
        id: placeholder.id,
        assetId: placeholder.assetId,
        x: placeholder.x,
        y: placeholder.y,
        targetWidth: placeholder.targetWidth,
        targetHeight: placeholder.targetHeight,
        zIndex: placeholder.zIndex,
        label: assetMetadata?.placeholderLabel || assetMetadata?.label || undefined,
        purpose: assetMetadata?.placeholderPurpose || undefined,
      };
    });

    // Get blueprint path from project metadata
    const projectMetadata = getProjectMetadata(project);

    console.log(`GET /api/projects/${id}/placeholders - Found ${allPlaceholders.length} placeholders from ${project.assets.length} assets`);
    console.log(`Placeholders:`, allPlaceholders.map(p => ({ id: p.id, assetId: p.assetId, label: p.label })));

    return NextResponse.json({
      success: true,
      placeholders: allPlaceholders,
      blueprintPath: projectMetadata.blueprintPath || null,
    });
  } catch (error: any) {
    console.error("Failed to fetch placeholders:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
