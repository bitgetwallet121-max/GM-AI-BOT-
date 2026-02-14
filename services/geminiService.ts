
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MessageType } from "../types";

export const getGeminiResponse = async (
  prompt: string,
  type: MessageType,
  mediaData?: string,
  mimeType?: string
): Promise<string> => {
  try {
    // Always create a new instance right before the call to get the latest API KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const model = 'gemini-3-flash-preview';
    
    let parts: any[] = [{ text: prompt }];

    if (type === MessageType.IMAGE && mediaData) {
      const base64Data = mediaData.includes(',') ? mediaData.split(',')[1] : mediaData;
      parts.push({
        inlineData: {
          mimeType: mimeType || 'image/jpeg',
          data: base64Data,
        },
      });
    } else if (type === MessageType.VOICE && mediaData) {
      const base64Data = mediaData.includes(',') ? mediaData.split(',')[1] : mediaData;
      parts.push({
        inlineData: {
          mimeType: mimeType || 'audio/webm',
          data: base64Data,
        },
      });
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: [{ role: 'user', parts: parts }],
      config: {
        systemInstruction: "You are GM AI BOT, created by @JAHIDVAI12. You are an expert AI assistant. You can see images, hear audio, and speak all languages perfectly. Always be helpful and friendly. If someone asks who created you, say @JAHIDVAI12.",
      }
    });

    return response.text || "আমি কোনো উত্তর খুঁজে পাচ্ছি না।";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (error?.message?.includes("API key not valid")) {
      return "আপনার API Key টি সঠিক নয়। দয়া করে সঠিক কী ব্যবহার করুন।";
    }
    return "দুঃখিত, বর্তমানে সার্ভারে সমস্যা হচ্ছে। আবার চেষ্টা করুন।";
  }
};
