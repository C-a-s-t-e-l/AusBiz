import { GoogleGenAI } from "@google/genai";
import { BusinessSearchResult, WebSource } from "../types";

// Initialize the client with the API key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const searchBusinessOwner = async (query: string, searchType: 'name' | 'abn'): Promise<BusinessSearchResult> => {
  try {
    let promptContext = "";

    if (searchType === 'abn') {
      promptContext = `
        **Task**: Investigate the Australian Business Number (ABN) "${query}".
        
        **Investigation Steps**:
        1.  **Registry Lookup**: Search the Australian Business Register (ABR) or similar databases to identify the precise **Legal Entity Name** and **Entity Type** associated with this ABN.
        2.  **Entity Trace**: Using the identified Legal Entity Name, search for the business trading name and its operational details.
      `;
    } else {
      promptContext = `
        **Task**: Investigate the Australian business trading as "${query}".
        
        **Investigation Steps**:
        1.  **Identity Check**: Locate the official website and cross-reference with Australian government databases (ASIC, ABR) to find the Legal Entity Name and ABN.
      `;
    }

    const prompt = `
      ${promptContext}

      **Goal**: The user wants to reach out to the business owners with commercial real estate opportunities. You must find the **Key Decision Makers** and **Contact Details**.

      **Search Strategy**:
      1.  **Official Website Analysis**: Scan "About Us", "Team", "Directors", or "Investor Relations" pages for Founders, CEOs, or Directors.
      2.  **Contact Retrieval**: Look for direct email addresses, phone numbers, or LinkedIn profiles for these key individuals or the head office.
      3.  **Third-Party Verification**: Use sources like LinkedIn, Bloomberg, or business news to verify key personnel.

      **Report Requirements (Markdown)**:
      - **Legal Entity**: The formal company name/trust & ABN (if found).
      - **Key Person(s)**: Name and Title of the Owner, Founder, or Managing Director.
      - **Contact Info**: Phone numbers, Email addresses, or Head Office address found.
      - **Business Summary**: Brief description of what they do.
      - **Web Presence**: Verification status from their official site.

      **Format**:
      Present the findings in a clear, structured Markdown format with bold headings.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // Note: responseMimeType and responseSchema are NOT allowed when using googleSearch
      },
    });

    const text = response.text || "No detailed information found.";
    
    // Extract grounding chunks (sources)
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: WebSource[] = chunks
      .map((chunk: any) => chunk.web)
      .filter((web: any) => web !== undefined && web !== null)
      .map((web: any) => ({
        uri: web.uri,
        title: web.title || cleanUrl(web.uri),
      }));

    // Remove duplicate sources based on URI
    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    return {
      rawText: text,
      sources: uniqueSources,
    };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw new Error("Failed to retrieve business information. Please try again.");
  }
};

const cleanUrl = (url: string): string => {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace('www.', '');
  } catch {
    return url;
  }
};