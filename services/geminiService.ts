import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";

/* ——— Guardrails ——— */
const BASE_RULES = `
Use the UPLOADED NECKLACE AS-IS.
Do NOT redraw/replace/recolor/warp/liquify/mesh the product.
Preserve exact geometry, thickness, engravings, gemstones, line weights.

CRITICAL SCALING & MINIMALISM (STRICT):
- The necklace and charm MUST appear DELICATE, DAINTY, and MINIMALIST.
- IRRESPECTIVE of the input image size, SCALE DOWN the product significantly to fit realistically on a human neck.
- The charm/pendant size must be SMALL relative to the model's neck. It should look like a fine jewelry piece, not a large prop.
- PROPORTION RULE: The charm width should be approximately 5-10% of the model's neck width. It must look tiny and elegant.

REALISM & SKIN (Crucial):
- Use HYPER-REALISTIC human skin textures (visible pores, vellus hair, natural imperfections).
- Avoid "plastic", "smooth", or "3D render" mannequin looks. The skin must look like a real photograph of a human model.
- Lighting must be cinematic and physical (subsurface scattering on skin).

Interaction:
- When hands are present, fingers must be anatomically correct, with natural skin detail and manicured nails.
- Chain interaction with skin/fingers must show realistic gravity and contact shadows.

Output Specs:
- Square 2000×2000 sRGB JPEG (quality 92). 
- 85mm-100mm portrait lens aesthetics (shallow DoF, bokeh).
- If any watermark/logo appears near edges, safely crop 3–5%.
- Product must remain the primary focus with shallow, natural depth of field.
`;

/* ——— 10 sahne: 0..4 model (bust), 5..9 hand/detail ——— */
const USER_SCENES: string[] = [
  // --- Mannequin / Model Shots (Hyper-Realistic) ---
  // 1. Standard portrait, realistic skin, no hands
  `Model Portrait (No Hands): Hyper-realistic skin texture, pore details visible. 3/4 angle of neck and clavicle. Warm studio lighting. Necklace sits delicately on the collarbone. The charm appears small, dainty, and minimalist relative to the neck.`,
  
  // 2. Hand interaction (adjusting)
  `Model with Hand Interaction: Real human hand gently touching/adjusting the necklace chain near the collarbone. Natural manicure. Soft daylight. Shallow depth of field focusing on the jewelry. Very delicate sizing, small charm.`,
  
  // 3. Clothing / Styling
  `Model Styling: Wearing a crisp white shirt, collar open. Necklace resting directly on skin. Natural sunlight, skin texture highly detailed (not plastic). Necklace looks tiny, elegant, and perfectly scaled for a human neck.`,
  
  // 4. Hand interaction (holding pendant)
  `Model Holding Pendant: Model's hand lifting the pendant slightly from the chest, held between thumb and index finger. Focus on the pendant details. Background blurred skin tones. Minimalist fit, charm is small.`,
  
  // 5. Different Angle/Lighting
  `Golden Hour Portrait: Warm side-lighting emphasizing skin texture and gold/silver reflections on the chain. Neck and shoulder view from a high angle. Ultra-realistic human skin. The necklace is a subtle, small detail.`,

  // --- Decor/Detail Shots (Hand holding charm end as requested) ---
  // 6. Suspended against blur
  `Hand Detail - Suspended: A realistic hand holding the necklace by the charm/pendant end, letting it dangle in mid-air. Background is a soft creamy bokeh. High realism. Small scale charm.`,
  
  // 7. Pinch grip against dark
  `Hand Detail - Pinch Grip: Thumb and forefinger pinching the charm end of the necklace. The rest of the chain blurs away. Moody, elegant lighting. Focus on the charm which looks dainty.`,
  
  // 8. Over Palm/Fingers
  `Hand Detail - Draped on Fingers: The necklace chain and charm draped loosely over realistic fingers. Hand is relaxed. Soft, clean studio light. Close-up macro feel but the charm remains small.`,
  
  // 9. Holding against fabric
  `Hand Detail - Fabric Backdrop: A hand holding the pendant up against a blurred silk fabric background. The necklace is taut. Very sharp detail on the product. Delicate proportions.`,
  
  // 10. Creative Hold
  `Hand Detail - Artistic Hold: Hand holding the chain such that the charm hangs down prominently. Backlit by soft window light. Ethereal and delicate vibe. Minimalist elegance.`,
];

/** Gerekirse eski API ile uyumluluk */
export async function editImageWithPrompt(
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string> {
  if (!process.env.API_KEY) throw new Error("API Key not found");
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: {
      parts: [
        { inlineData: { data: base64ImageData, mimeType } },
        { text: prompt },
      ],
    },
    config: { 
      responseModalities: [Modality.IMAGE],
      imageConfig: { imageSize: '2K', aspectRatio: '1:1' }
    },
  });

  const part = response.candidates?.[0]?.content?.parts?.find(p => (p as any).inlineData);
  if (!part || !(part as any).inlineData) throw new Error("No image generated");

  const generatedMimeType = (part as any).inlineData.mimeType;
  const generatedBase64 = (part as any).inlineData.data;
  return `data:${generatedMimeType};base64,${generatedBase64}`;
}

/** Tek inputtan 10 sahne üretir; onProgress(i,total) i=1..10 */
export async function generateNecklaceSet(
  base64ImageData: string,
  mimeType: string,
  onProgress?: (index: number, total: number) => void
): Promise<{ dataUrl: string; name: string }[]> {
  const total = 10;
  const out: { dataUrl: string; name: string }[] = [];

  for (let i = 0; i < total; i++) {
    // Re-instantiate ai client for each request to ensure fresh API key if changed
    if (!process.env.API_KEY) throw new Error("API Key not found");
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `${BASE_RULES}\n\nScene:\n${USER_SCENES[i]}\nCamera: 85mm-100mm macro/portrait; product must stay unchanged and primary focus.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-image-preview",
      contents: {
        parts: [
          { inlineData: { data: base64ImageData, mimeType } },
          { text: prompt },
        ],
      },
      config: { 
        responseModalities: [Modality.IMAGE],
        imageConfig: { imageSize: '2K', aspectRatio: '1:1' }
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.find(p => (p as any).inlineData);
    if (!part || !(part as any).inlineData) throw new Error(`Scene ${i + 1}: No image`);

    const genMime = (part as any).inlineData.mimeType || "image/jpeg";
    const genBase64 = (part as any).inlineData.data;
    const dataUrl = `data:${genMime};base64,${genBase64}`;

    // 2000×2000'e normalize
    const normalized = await ensure2000(dataUrl, 2000, 2000, 0.92);

    const name =
      i < 5
        ? `necklace_model_${String(i + 1).padStart(2, "0")}_2000.jpg`
        : `necklace_detail_${String(i - 4).padStart(2, "0")}_2000.jpg`;

    out.push({ dataUrl: normalized, name });
    onProgress?.(i + 1, total);
  }

  return out;
}

/* ——— Yardımcı: dataURL'i 2000×2000 JPEG'e normalle ——— */
async function ensure2000(
  dataUrl: string,
  width = 2000,
  height = 2000,
  quality = 0.92
): Promise<string> {
  const img = await loadImage(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  const scale = Math.min(width / img.width, height / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  const x = (width - w) / 2;
  const y = (height - h) / 2;
  ctx.drawImage(img, x, y, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}