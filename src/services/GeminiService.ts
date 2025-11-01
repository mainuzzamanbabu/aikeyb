import { GoogleGenerativeAI } from '@google/generative-ai';
import { StorageService } from './StorageService';

export interface TextTransformation {
  type: 'autocorrect' | 'grammar' | 'professional' | 'casual' | 'email' | 'custom';
  prompt?: string;
}

export interface CorrectionResult {
  originalText: string;
  correctedText: string;
  hasChanges: boolean;
  confidence: number;
}

class GeminiServiceClass {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;
  private isInitialized = false;
  
  async initialize(): Promise<void> {
    try {
      const apiKey = await StorageService.getApiKey();
      if (!apiKey) {
        console.warn('No API key configured');
        return;
      }
      
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });
      this.isInitialized = true;
      console.log('Gemini Service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Gemini Service:', error);
      this.isInitialized = false;
    }
  }
  
  async transformText(text: string, transformation: TextTransformation): Promise<string> {
    if (!this.isInitialized || !this.model) {
      await this.initialize();
      if (!this.model) {
        throw new Error('Gemini API not configured. Please add your API key in settings.');
      }
    }
    
    const prompt = this.buildPrompt(text, transformation);
    
    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const transformedText = response.text();
      
      return transformedText.trim();
    } catch (error: any) {
      console.error('Gemini API error:', error);
      
      if (error.message?.includes('API_KEY')) {
        throw new Error('Invalid API key. Please check your settings.');
      }
      
      throw new Error(`AI processing failed: ${error.message || 'Unknown error'}`);
    }
  }
  
  private buildPrompt(text: string, transformation: TextTransformation): string {
    const prompts: Record<string, string> = {
      autocorrect: `Fix ONLY spelling errors in this text. Do not change grammar or sentence structure. Return ONLY the corrected text with no explanations:\n\n${text}`,
      
      grammar: `Fix grammar and spelling errors in this text. Maintain the original tone and style. Return ONLY the corrected text:\n\n${text}`,
      
      professional: `Rewrite this text in a professional, formal tone. Keep it concise and clear. Return ONLY the rewritten text:\n\n${text}`,
      
      casual: `Rewrite this text in a casual, friendly tone. Keep it natural and conversational. Return ONLY the rewritten text:\n\n${text}`,
      
      email: `Convert this into a professional email format with proper greeting, body, and closing. Return ONLY the email:\n\n${text}`,
      
      custom: transformation.prompt 
        ? `${transformation.prompt}\n\nText to process:\n${text}\n\nReturn ONLY the processed text.`
        : text,
    };
    
    return prompts[transformation.type] || text;
  }
  
  async autocorrect(text: string): Promise<CorrectionResult> {
    try {
      const correctedText = await this.transformText(text, { type: 'autocorrect' });
      
      return {
        originalText: text,
        correctedText,
        hasChanges: text !== correctedText,
        confidence: 0.95,
      };
    } catch (error) {
      console.error('Autocorrect error:', error);
      return {
        originalText: text,
        correctedText: text,
        hasChanges: false,
        confidence: 0,
      };
    }
  }
  
  async fixGrammar(text: string): Promise<string> {
    return this.transformText(text, { type: 'grammar' });
  }
  
  async makeProfessional(text: string): Promise<string> {
    return this.transformText(text, { type: 'professional' });
  }
  
  async makeCasual(text: string): Promise<string> {
    return this.transformText(text, { type: 'casual' });
  }
  
  async convertToEmail(text: string): Promise<string> {
    return this.transformText(text, { type: 'email' });
  }
  
  isReady(): boolean {
    return this.isInitialized && this.model !== null;
  }
}

export const GeminiService = new GeminiServiceClass();
