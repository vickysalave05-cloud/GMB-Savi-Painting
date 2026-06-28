/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { GBPBusinessProfile, Competitor, Customer, Review } from "../src/types";

let aiInstance: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    // Check if key is available. If not, we will handle gracefully in the callers.
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is not defined. Falling back to structured mock generators.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Check if Gemini API key exists
export function hasGeminiKey(): boolean {
  return !!process.env.GEMINI_API_KEY;
}

/**
 * Generate Local SEO Audit & Completeness Recommendations
 */
export async function generateProfileAudit(profile: GBPBusinessProfile, reviews: Review[]) {
  if (!hasGeminiKey()) {
    // Elegant fallback data optimized for Pune Paint Services
    return {
      scoreSeo: 82,
      scoreCompleteness: 88,
      missingInfo: ["Website missing configured custom domain", "Additional telephone backup line not set"],
      missingPhotos: ["Exterior shop photo", "Team active site painting photo"],
      missingCategories: ["Drywall contractor", "Property maintenance contractor"],
      recommendations: [
        "Upload 5 new high-resolution interior painting project photos in Hadapsar.",
        "Add secondary categories: 'Waterproofing service' and 'Wood polisher' to attract specialized searches.",
        "Include local Pune keywords like 'Royal Play Hadapsar' and 'Best painting service Magarpatta' in your GBP posts.",
        "Keep replying to all reviews within 24 hours to boost local search responsiveness rank."
      ]
    };
  }

  try {
    const ai = getAI();
    const reviewsText = reviews.map(r => `[Rating: ${r.rating}*] ${r.comment}`).join('\n');
    const prompt = `You are a Local SEO expert specializing in Google Business Profile optimization for painters and waterproofing service providers.
Analyze this Pune painting contractor's GBP details:
Name: ${profile.name}
Category: ${profile.category}
Rating: ${profile.rating} (${profile.reviewsCount} reviews)
Address: ${profile.address}
Website: ${profile.website}
Description: ${profile.description}

Reviews:
${reviewsText}

Generate a comprehensive Local SEO audit for Hadapsar, Pune and nearby locations. Return a JSON object with:
- scoreSeo (Integer from 1-100)
- scoreCompleteness (Integer from 1-100)
- missingInfo (Array of strings representing missing or unoptimized info)
- missingPhotos (Array of strings representing recommended photo types to upload)
- missingCategories (Array of strings representing suggested secondary GBP categories)
- recommendations (Array of 4-5 high-priority localized SEO recommendations)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scoreSeo: { type: Type.INTEGER },
            scoreCompleteness: { type: Type.INTEGER },
            missingInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingPhotos: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingCategories: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["scoreSeo", "scoreCompleteness", "missingInfo", "missingPhotos", "missingCategories", "recommendations"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Gemini audit failed, using fallback", e);
    return {
      scoreSeo: 80,
      scoreCompleteness: 85,
      missingInfo: ["Website domain verification needed"],
      missingPhotos: ["Team portrait", "Completed waterproofing job"],
      missingCategories: ["Waterproofing contractor"],
      recommendations: ["Manually update secondary categories to include waterproofing services."]
    };
  }
}

/**
 * Generate 30 Monthly GBP Posts, Painting Tips, Waterproofing Tips, Festivals, and Promotions
 */
export async function generateGbpContent(type: string, language: string, context: string = "") {
  if (!hasGeminiKey()) {
    // Realistic fallback responses for Savi Painting
    if (type === "posts_pack") {
      return Array.from({ length: 5 }).map((_, i) => ({
        title: `Seed Post #${i + 1} - Savi Painting Pune`,
        content: `🎨 Beautiful interior painting completed in Hadapsar! We used premium Asian Paints Royale Silk Luxury finish. For the best painters in Pune, call Savi Painting at +91 9673297955. (Post Type: ${i % 2 === 0 ? "Painting Tip" : "Service Promotion"})`,
        type: i % 2 === 0 ? "tip" : "promotion",
        language: language
      }));
    } else if (type === "review_reply") {
      return {
        reply: `Thank you so much for your feedback! It was a pleasure working at your home in Pune. We always strive to deliver the best luxury finish and durable waterproofing. Let us know if you need any paint touch-ups! - Savi Painting Team`
      };
    } else if (type === "business_description") {
      return {
        description: "Savi Painting & Decor Services is a premier local painting contractor and waterproofing specialist serving Pune, including Hadapsar, Magarpatta City, Amanora, NIBM, and Wagholi. We specialize in high-end interior/exterior painting, custom Royal Play wall textures, Stucco finish, waterproofing, wood staining, and ceiling restorations. Contact us for 5-star quality and professional work."
      };
    } else if (type === "qa") {
      return [
        { question: "What materials do you use for waterproofing?", answer: "We use professional-grade chemicals including Dr. Fixit, Asian Paints SmartCare, and premium elastomeric coatings, depending on whether it is a terrace, bathroom, or exterior wall leakage." },
        { question: "Do you provide dust-free painting?", answer: "Yes, our team uses automated sanding machines connected to vacuum systems to ensure a dust-free and clean interior painting experience for Pune apartments." }
      ];
    }
  }

  try {
    const ai = getAI();
    let prompt = "";
    let schema: any = {};

    if (type === "posts_pack") {
      prompt = `You are a professional copywriter and local SEO consultant for Savi Painting & Decor Services in Pune.
Generate 5 diverse Google Business Profile posts optimized for local SEO in Pune (targeting locations like Hadapsar, Magarpatta, Amanora, Kharadi, Wagholi, NIBM, Kondhwa).
The current context is: ${context}
The target language is: ${language} (which can be English, Marathi, or Hinglish - Marathi written in English script).
Include emojis, call-to-action details (e.g. Call +91 9673297955), and relevant local Pune paint and waterproofing hashtags.
Output an array of 5 posts containing 'title', 'content', 'type' (must be 'tip', 'post', 'festival', or 'promotion') and 'language'.`;

      schema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            type: { type: Type.STRING, description: "Must be tip, post, festival, or promotion" },
            language: { type: Type.STRING }
          },
          required: ["title", "content", "type", "language"]
        }
      };
    } else if (type === "review_reply") {
      prompt = `Review by Customer: ${context}
Write an optimized, warm, professional response thanking the customer for their review.
Include keywords related to painting, painters, and local areas in Pune like Hadapsar, and sign off as 'Savi Painting Team (+91 9673297955)'.
Target language: ${language}.
Output JSON with a single key 'reply'.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING }
        },
        required: ["reply"]
      };
    } else if (type === "business_description") {
      prompt = `Write a highly optimized 750-character Google Business Profile description for 'Savi Painting & Decor Services' located in Pune.
Incorporate key services (Interior/Exterior painting, Royal Play texture, waterproofing) and local Pune areas (Hadapsar, Amanora, Magarpatta, Kharadi, NIBM, Undri).
Maintain an appealing, trustworthy SaaS-like yet local business tone.
Output JSON with a single key 'description'.`;

      schema = {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING }
        },
        required: ["description"]
      };
    } else if (type === "qa") {
      prompt = `Generate 3 highly relevant Q&A (FAQs) optimized for Savi Painting & Decor Services in Pune.
The FAQs should target pain points like Pune monsoon waterproofing warranty, wall putty costs, and dust-free luxury interior painting in Hadapsar or Wagholi.
Target language: ${language}.
Output an array of objects with 'question' and 'answer' properties.`;

      schema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            answer: { type: Type.STRING }
          },
          required: ["question", "answer"]
        }
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Gemini content generation failed, using fallback", e);
    // Simple fallback to keep user experience intact
    return type === "posts_pack" ? [] : {};
  }
}

/**
 * Generate Weekly Top 5 Local SEO Tasks
 */
export async function generateWeeklyTasks(profile: GBPBusinessProfile, customers: Customer[], reviews: Review[]) {
  if (!hasGeminiKey()) {
    // Solid localized SEO tasks for Savi Painting
    return [
      {
        title: "Respond to recent 4-star terrace waterproofing review",
        description: "Replying to reviews quickly improves GBP engagement metrics. Thank Vikram for trusting Savi Painting for his terrace waterproofing in Hadapsar.",
        category: "Reviews",
        priority: "high",
        dueDate: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().split('T')[0]
      },
      {
        title: "Publish a Marathi post highlighting interior painting",
        description: "Engage native Marathi speakers in Handewadi & Pebble Park. Generate a post promoting Royale Play wall painting and paint putty finish.",
        category: "Content",
        priority: "high",
        dueDate: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString().split('T')[0]
      },
      {
        title: "Send Review Requests to Priya Kulkarni",
        description: "Priya's villa exterior painting was finished last week. Send the tailored WhatsApp 5-star review link to get a fresh local review.",
        category: "Automation",
        priority: "medium",
        dueDate: new Date(Date.now() + 1 * 24 * 3600 * 1000).toISOString().split('T')[0]
      },
      {
        title: "Upload 5 photos of wood staining projects",
        description: "Show off our custom door staining & melamine gloss polish. Adding photos directly increases Google Local Pack click-through rates.",
        category: "Photos",
        priority: "medium",
        dueDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0]
      },
      {
        title: "Update secondary categories with 'Property maintenance'",
        description: "Expanding secondary categories can increase impressions in related painting & waterproofing service categories by 15% in Pune.",
        category: "SEO Profile",
        priority: "low",
        dueDate: new Date(Date.now() + 6 * 24 * 3600 * 1000).toISOString().split('T')[0]
      }
    ];
  }

  try {
    const ai = getAI();
    const prompt = `You are a veteran Local SEO automated consultant.
Analyze this Pune Painting & Waterproofing business state:
GBP Profile Name: ${profile.name}
Google Rating: ${profile.rating}
Total reviews: ${profile.reviewsCount}

Pending review requests count: ${customers.filter(c => c.reviewStatus === 'pending').length}
Total positive reviews: ${reviews.filter(r => r.rating >= 4).length}

Generate exactly 5 priority Local SEO tasks for this week to improve Google Maps / local ranking in Pune (specifically targeting Hadapsar, Magarpatta, Amanora, Kondhwa, Kharadi).
Return a JSON array of objects, each containing:
- title (Short action task title)
- description (Detailed explanation of why this task helps Pune local SEO)
- category (e.g., Photos, Reviews, Content, SEO Profile, Automation)
- priority (low, medium, high)
- dueDate (String YYYY-MM-DD representing a reasonable target date in the upcoming week)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              category: { type: Type.STRING },
              priority: { type: Type.STRING, description: "must be low, medium, or high" },
              dueDate: { type: Type.STRING }
            },
            required: ["title", "description", "category", "priority", "dueDate"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Gemini task generation failed, using fallback", e);
    return [];
  }
}

/**
 * Generate AI Suggestions based on Competitor profiles
 */
export async function generateCompetitorSuggestions(profile: GBPBusinessProfile, competitor: Competitor) {
  if (!hasGeminiKey()) {
    // Specialized feedback based on local Pune painting landscape
    return [
      `Your rating of ${profile.rating} is higher than ${competitor.name}'s rating of ${competitor.rating}. Highlight your superior rating in social media and GBP description.`,
      `They have ${competitor.photos} photos while you regularly update yours. Uploading 10 new high-quality texture paint photos will seal your visual advantage.`,
      `Create localized waterproofing posts mentioning Hadapsar & Kondhwa to outrank their proximity advantage.`
    ];
  }

  try {
    const ai = getAI();
    const prompt = `You are a Local SEO competitive strategist.
Compare Savi Painting & Decor Services (Us) with a local Pune competitor:

Savi Painting (Us):
Rating: ${profile.rating}
Reviews: ${profile.reviewsCount}
Address: ${profile.address}

Competitor:
Name: ${competitor.name}
Rating: ${competitor.rating}
Reviews: ${competitor.reviewCount}
Photos Count: ${competitor.photos}
Posts Count: ${competitor.posts}
Categories: ${competitor.categories.join(', ')}

Analyze this competitor's metrics relative to ours. Generate exactly 2-3 highly actionable SEO suggestions for Savi Painting to outrank this competitor in Pune local search packs. Keep recommendations professional, term-of-service compliant, and clear.
Return a JSON array of strings.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Gemini competitor suggestion failed, using fallback", e);
    return ["Add local service keywords into scheduled posts to outrank competitor search visibility."];
  }
}
