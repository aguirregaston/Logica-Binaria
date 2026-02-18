import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBinaryExplanation = async (
  bin1: string,
  bin2: string,
  operation: string,
  resultBinary: string,
  resultDecimal: number
): Promise<string> => {
  try {
    const prompt = `
      Actúa como un profesor experto de "Fundamentos de Informática" para ingeniería.
      Explica paso a paso la operación binaria: ${bin1} ${operation} ${bin2} = ${resultBinary} (Decimal: ${resultDecimal}).
      
      Reglas:
      1. Sé breve, directo y usa un tono académico pero accesible.
      2. Muestra la operación en vertical (alineando los bits) para visualizar los acarreos (carries) o préstamos (borrows).
      3. Si hay números negativos, explica brevemente cómo se manejan (signo magnitud o complemento a 2 si aplica, pero prioriza la lógica matemática simple).
      4. Usa formato Markdown.
      5. No uses introducciones genéricas, ve directo a la explicación matemática.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Speed over deep thought for simple math
      }
    });

    return response.text || "No se pudo generar una explicación.";
  } catch (error) {
    console.error("Error generating explanation:", error);
    return "Ocurrió un error al conectar con el tutor virtual. Por favor intenta de nuevo.";
  }
};