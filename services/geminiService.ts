
import { GoogleGenAI, Type } from "@google/genai";
import { TimetableEntry, Subject, User, ClassRoom } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  /**
   * Generates a suggested timetable distribution based on subjects and teachers.
   */
  async suggestTimetable(
    subjects: Subject[],
    teachers: User[],
    classes: ClassRoom[]
  ): Promise<string> {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Suggest a balanced weekly timetable structure for a school with the following data:
      Subjects: ${subjects.map(s => s.name).join(', ')}
      Classes: ${classes.map(c => c.name).join(', ')}
      Available Teachers: ${teachers.map(t => t.name).join(', ')}
      
      Provide a logical distribution of hours for a standard 5-day week (Monday to Friday, 8:00 to 16:00). 
      Format as a readable list of suggestions.`,
      config: {
        temperature: 0.7,
      }
    });
    return response.text || "Failed to generate suggestions.";
  },

  /**
   * Analyzes student grades and provides feedback.
   */
  async analyzePerformance(studentName: string, grades: any[]): Promise<string> {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the academic performance of student ${studentName} based on these grades:
      ${JSON.stringify(grades)}
      
      Provide:
      1. Strengths
      2. Areas for improvement
      3. A motivational sentence for the student.
      Keep it professional and concise.`,
      config: {
        temperature: 0.5,
      }
    });
    return response.text || "Analysis unavailable.";
  }
};
