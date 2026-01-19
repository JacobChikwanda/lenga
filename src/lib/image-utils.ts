// Utility functions for working with images

/**
 * Get image dimensions and mime type from a file
 */
export async function getImageInfo(file: File): Promise<{
  width: number;
  height: number;
  mimeType: string;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.width,
        height: img.height,
        mimeType: file.type || "image/png",
      });
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      // Return defaults if image fails to load
      resolve({
        width: 0,
        height: 0,
        mimeType: file.type || "image/png",
      });
    };
    
    img.src = url;
  });
}

/**
 * Get image dimensions from a URL
 */
export async function getImageInfoFromUrl(url: string): Promise<{
  width: number;
  height: number;
  mimeType: string;
}> {
  return new Promise((resolve) => {
    const img = new Image();
    
    img.onload = () => {
      // Try to determine mime type from URL
      let mimeType = "image/png";
      if (url.includes(".jpg") || url.includes(".jpeg")) mimeType = "image/jpeg";
      else if (url.includes(".gif")) mimeType = "image/gif";
      else if (url.includes(".webp")) mimeType = "image/webp";
      
      resolve({
        width: img.width,
        height: img.height,
        mimeType,
      });
    };
    
    img.onerror = () => {
      resolve({
        width: 0,
        height: 0,
        mimeType: "image/png",
      });
    };
    
    img.src = url;
  });
}
