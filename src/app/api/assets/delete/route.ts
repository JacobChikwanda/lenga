import { NextRequest, NextResponse } from "next/server";
import { deleteAsset } from "@/features/studio/actions/assetActions";

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { filePath } = body;
    
    if (!filePath) {
      return NextResponse.json(
        { success: false, error: "File path is required" },
        { status: 400 }
      );
    }
    
    const result = await deleteAsset(filePath);
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
