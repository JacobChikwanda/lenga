import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

const UPLOADS_DIR = join(process.cwd(), "uploads");

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;
    // Join path segments to handle nested directories like "final/filename.png"
    const filename = pathSegments.join("/");
    const filePath = join(UPLOADS_DIR, filename);
    
    // Security: Prevent directory traversal attacks
    const normalizedPath = filePath.replace(/\\/g, "/");
    const normalizedUploadsDir = UPLOADS_DIR.replace(/\\/g, "/");
    if (!normalizedPath.startsWith(normalizedUploadsDir)) {
      return NextResponse.json(
        { success: false, error: "Invalid file path" },
        { status: 403 }
      );
    }
    
    if (!existsSync(filePath)) {
      return NextResponse.json(
        { success: false, error: "File not found" },
        { status: 404 }
      );
    }
    
    const fileBuffer = await readFile(filePath);
    const contentType = getContentType(filename);
    
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

function getContentType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  const contentTypes: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
  };
  return contentTypes[ext || ""] || "application/octet-stream";
}
