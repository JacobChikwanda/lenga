import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getProjectMetadata, getAssetMetadata } from "@/lib/metadata-helpers";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const original = await prisma.project.findUnique({
      where: { id },
      include: { assets: true },
    });

    if (!original) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    // Copy metadata from original project
    const originalMetadata = getProjectMetadata(original);

    const project = await prisma.project.create({
      data: {
        name: `${original.name} (Copy)`,
        description: original.description,
        metadata: originalMetadata,
        assets: {
          create: original.assets.map((a) => {
            const assetMetadata = getAssetMetadata(a);
            return {
              filePath: a.filePath,
              assetType: a.assetType,
              width: a.width,
              height: a.height,
              mimeType: a.mimeType,
              metadata: assetMetadata,
            };
          }),
        },
      },
      include: { assets: true },
    });

    return NextResponse.json({ success: true, project }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
