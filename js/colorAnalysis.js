/**
 * @file colorAnalysis.js
 * Extracts dominant colors from an uploaded image using Canvas API.
 */

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

function colorDistance(c1, c2) {
  return Math.sqrt(
    Math.pow(c1.r - c2.r, 2) +
    Math.pow(c1.g - c2.g, 2) +
    Math.pow(c1.b - c2.b, 2)
  );
}

function kMeansClustering(pixels, k, maxIterations) {
  if (pixels.length === 0) return [];
  
  // Initialize centroids randomly
  let centroids = [];
  for (let i = 0; i < k; i++) {
    const p = pixels[Math.floor(Math.random() * pixels.length)];
    centroids.push({ r: p.r, g: p.g, b: p.b });
  }
  
  let clusters = [];
  
  for (let iter = 0; iter < maxIterations; iter++) {
    clusters = Array.from({ length: k }, () => []);
    
    // Assign pixels
    for (let p of pixels) {
      let minDist = Infinity;
      let minIdx = 0;
      for (let i = 0; i < k; i++) {
        const dist = colorDistance(p, centroids[i]);
        if (dist < minDist) {
          minDist = dist;
          minIdx = i;
        }
      }
      clusters[minIdx].push(p);
    }
    
    // Update centroids
    let changed = false;
    for (let i = 0; i < k; i++) {
      if (clusters[i].length === 0) continue;
      
      let sumR = 0, sumG = 0, sumB = 0;
      for (let p of clusters[i]) {
        sumR += p.r; sumG += p.g; sumB += p.b;
      }
      const newR = sumR / clusters[i].length;
      const newG = sumG / clusters[i].length;
      const newB = sumB / clusters[i].length;
      
      if (Math.abs(centroids[i].r - newR) > 1 || 
          Math.abs(centroids[i].g - newG) > 1 || 
          Math.abs(centroids[i].b - newB) > 1) {
        changed = true;
      }
      
      centroids[i] = { r: newR, g: newG, b: newB };
    }
    
    if (!changed) break;
  }
  
  return clusters.map((cluster, i) => {
    const {r, g, b} = centroids[i];
    const {h, s, l} = rgbToHsl(r, g, b);
    return {
      r: Math.round(r), g: Math.round(g), b: Math.round(b),
      h, s, l,
      hex: rgbToHex(r, g, b),
      size: cluster.length
    };
  }).filter(c => c.size > 0).sort((a, b) => b.size - a.size);
}

/**
 * Analyzes an image to extract dominant colors and detect skin tone/undertone.
 * @param {File} imageFile - The image file to analyze
 * @returns {Promise<Object>} The analysis results
 */
export function analyzeImage(imageFile) {
  return new Promise((resolve, reject) => {
    if (!imageFile) {
      return reject(new Error("No file provided"));
    }
    
    const timeout = setTimeout(() => {
      reject(new Error("Image processing timed out after 10s"));
    }, 10000);

    const img = new Image();
    const url = URL.createObjectURL(imageFile);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        
        // Scale to max 200x200
        const scale = Math.min(200 / img.width, 200 / img.height, 1);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        canvas.width = w;
        canvas.height = h;
        
        ctx.drawImage(img, 0, 0, w, h);
        
        // Center 60%
        const startX = Math.floor(w * 0.2);
        const startY = Math.floor(h * 0.2);
        const sampleW = Math.floor(w * 0.6);
        const sampleH = Math.floor(h * 0.6);
        
        const imageData = ctx.getImageData(startX, startY, sampleW, sampleH);
        const data = imageData.data;
        
        const pixels = [];
        // Sample every 4th pixel for performance (step by 16)
        for (let i = 0; i < data.length; i += 16) {
          const r = data[i];
          const g = data[i+1];
          const b = data[i+2];
          const a = data[i+3];
          
          if (a < 128) continue;
          
          const {l} = rgbToHsl(r, g, b);
          if (l < 10 || l > 95) continue; // Filter dark/light
          
          pixels.push({r, g, b});
        }
        
        if (pixels.length === 0) {
          throw new Error("No usable pixels found in image center");
        }
        
        const dominantColors = kMeansClustering(pixels, 5, 10).map(({size, ...c}) => c);
        
        if (dominantColors.length === 0) {
          throw new Error("Failed to extract dominant colors");
        }
        
        // Detect skin tone
        let skinTone = dominantColors[0];
        let bestSkinScore = -1;
        
        for (let c of dominantColors) {
          if (c.h >= 5 && c.h <= 50 && c.s >= 15 && c.s <= 75 && c.l >= 25 && c.l <= 80) {
            // Give preference to largest cluster that fits
            skinTone = c;
            break; 
          }
        }
        
        // Determine undertone
        let undertone = 'neutral';
        let warmth = 0.5;
        
        if ((skinTone.h >= 15 && skinTone.h <= 45) && skinTone.s >= 20) {
          undertone = 'warm';
          warmth = 0.7 + (skinTone.h - 15) / 100;
        } else if (skinTone.h >= 0 && skinTone.h < 15 || skinTone.h > 340 || skinTone.s < 20) {
          undertone = 'cool';
          warmth = 0.3 - (skinTone.h < 15 ? skinTone.h : 360 - skinTone.h) / 100;
        }
        warmth = Math.max(0, Math.min(1, warmth)); // clamp
        
        clearTimeout(timeout);
        resolve({
          dominantColors,
          undertone,
          warmth,
          skinTone
        });
        
      } catch (err) {
        clearTimeout(timeout);
        reject(new Error(`Failed to process image: ${err.message}`));
      }
    };
    
    img.onerror = () => {
      clearTimeout(timeout);
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image file"));
    };
    
    img.src = url;
  });
}
