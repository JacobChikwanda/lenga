"use server";

import { writeFile, readFile, unlink, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

const UPLOADS_DIR = join(process.cwd(), "uploads");

// Ensure uploads directory exists
async function ensureUploadsDir() {
  if (!existsSync(UPLOADS_DIR)) {
    await mkdir(UPLOADS_DIR, { recursive: true });
  }
}

export async function saveAsset(file: File): Promise<{ success: boolean; filePath?: string; error?: string }> {
  try {
    await ensureUploadsDir();
    
    const fileExtension = file.name.split('.').pop() || 'jpg';
    const fileName = `${uuidv4()}.${fileExtension}`;
    const filePath = join(UPLOADS_DIR, fileName);
    
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    await writeFile(filePath, buffer);
    
    return { success: true, filePath: `/uploads/${fileName}` };
  } catch (error) {
    console.error("Failed to save asset:", error);
    return { success: false, error: String(error) };
  }
}

export async function deleteAsset(filePath: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (!filePath.startsWith('/uploads/')) {
      return { success: false, error: "Invalid file path" };
    }
    
    const fileName = filePath.replace('/uploads/', '');
    const fullPath = join(UPLOADS_DIR, fileName);
    
    if (existsSync(fullPath)) {
      await unlink(fullPath);
    }
    
    return { success: true };
  } catch (error) {
    console.error("Failed to delete asset:", error);
    return { success: false, error: String(error) };
  }
}

export async function readAssetFile(filePath: string): Promise<{ success: boolean; buffer?: Buffer; error?: string }> {
  try {
    if (!filePath.startsWith('/uploads/')) {
      return { success: false, error: "Invalid file path" };
    }
    
    const fileName = filePath.replace('/uploads/', '');
    const fullPath = join(UPLOADS_DIR, fileName);
    
    if (!existsSync(fullPath)) {
      return { success: false, error: "File not found" };
    }
    
    const buffer = await readFile(fullPath);
    return { success: true, buffer };
  } catch (error) {
    console.error("Failed to read asset:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Save blueprint image to uploads directory
 * Uses "blueprint_" prefix for easy identification
 */
export async function saveBlueprintImage(buffer: Buffer): Promise<{ success: boolean; filePath?: string; error?: string }> {
  try {
    await ensureUploadsDir();
    
    const fileName = `blueprint_${uuidv4()}.png`;
    const filePath = join(UPLOADS_DIR, fileName);
    
    await writeFile(filePath, buffer);
    
    return { success: true, filePath: `/uploads/${fileName}` };
  } catch (error) {
    console.error("Failed to save blueprint image:", error);
    return { success: false, error: String(error) };
  }
}
