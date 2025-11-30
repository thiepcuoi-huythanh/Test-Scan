import { GoogleGenAI, Type } from "@google/genai";
import { ProductInfo } from "../types";

export const identifyProduct = async (barcode: string): Promise<ProductInfo> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Use Flash for speed
  const modelId = "gemini-2.5-flash";

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `I scanned a barcode with the value "${barcode}". 
      Based on general knowledge of UPC/EAN codes, identified the likely product name and a general category.
      If it's a random number, generate a plausible generic name like "Unknown Item ${barcode}" and category "Misc".
      Be concise.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: "The estimated name of the product",
            },
            category: {
              type: Type.STRING,
              description: "The category of the product (e.g., Grocery, Electronics)",
            },
          },
          required: ["name", "category"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as ProductInfo;
    }
    
    return { name: `Item ${barcode}`, category: "Uncategorized" };
  } catch (error) {
    console.error("Gemini identification failed:", error);
    return { name: `Item ${barcode}`, category: "Unknown" };
  }
};