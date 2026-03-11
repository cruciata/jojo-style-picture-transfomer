import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || "" });

export async function transformToJoJoStyle(base64Image: string, mimeType: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1],
              mimeType: mimeType,
            },
          },
          {
            text: `Transform this image into a classic JoJo's Bizarre Adventure Manga Cover style (Hirohiko Araki's 90s era, like Part 4 or Part 5). 
            Key features: 1. Extremely bold, thick ink lines. 2. Dramatic cross-hatching and heavy black shadows. 3. Vibrant, non-naturalistic color palette. 4. Dynamic 'JoJo Pose'. 5. Add large, stylized 'Menacing' (ゴゴゴ) katakana sound effects.
            
            Also, based on the person's appearance and the resulting style, generate a Stand Profile in the following JSON format at the END of your response:
            {
              "name": "Stand Name (Musical-themed, in Chinese)",
              "name_jp": "Stand Name in Katakana (Japanese)",
              "name_en": "Stand Name in English",
              "master_jp": "Stand Master Name in Katakana (Japanese)",
              "master_cn": "Stand Master Name in Chinese",
              "ability": "Ability Description (Unique and bizarre, in Chinese)",
              "stats": {
                "power": "A-E",
                "speed": "A-E",
                "range": "A-E",
                "durability": "A-E",
                "precision": "A-E",
                "potential": "A-E"
              }
            }`,
          },
        ],
      }
    });

    let imageUrl = "";
    let standProfile = null;

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      } else if (part.text) {
        try {
          // Extract JSON from text
          const jsonMatch = part.text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            standProfile = JSON.parse(jsonMatch[0]);
          }
        } catch (e) {
          console.error("Failed to parse stand profile JSON:", e);
        }
      }
    }

    if (!imageUrl) throw new Error("No image generated");

    return {
      imageUrl,
      standProfile: standProfile || {
        name: "未知替身",
        ability: "能力觉醒中...",
        stats: { power: "?", speed: "?", range: "?", durability: "?", precision: "?", potential: "?" }
      }
    };
  } catch (error) {
    console.error("Error transforming image:", error);
    throw error;
  }
}
