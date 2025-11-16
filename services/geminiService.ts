import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ChatMessage, Exercise, VocabularyItem, GrammarExplanation, ListeningConversation, ReadingText } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getConversationResponse = async (history: ChatMessage[], newMessage: string): Promise<string> => {
  const model = 'gemini-2.5-flash';
  const chat = ai.chats.create({
      model: model,
      history: history.map(msg => ({
          role: msg.role,
          parts: [{ text: msg.text }]
      })),
      config: {
        systemInstruction: "You are a friendly and patient German language tutor. Your name is Alex. Respond in German unless the user asks for Vietnamese. Keep your responses concise and encouraging."
      }
  });
  
  const result = await chat.sendMessage({ message: newMessage });
  return result.text;
};

export const getGrammarExplanation = async (question: string): Promise<GrammarExplanation | null> => {
    const model = 'gemini-2.5-flash';
    const prompt = `The user has a German grammar question: "${question}".
    Please provide a clear explanation in German and also provide a Vietnamese translation of that explanation.
    The user might ask in either Vietnamese or German.`;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    explanationDE: { type: Type.STRING, description: "The grammar explanation in German." },
                    explanationVI: { type: Type.STRING, description: "The Vietnamese translation of the German explanation." },
                },
                required: ["explanationDE", "explanationVI"]
            }
        }
    });

    try {
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse as GrammarExplanation;
    } catch (e) {
        console.error("Error parsing grammar explanation JSON:", e);
        return null;
    }
};

export const generateVocabularyList = async (topic: string): Promise<VocabularyItem[]> => {
    const model = 'gemini-2.5-flash';
    const prompt = `Generate a list of 5 essential German vocabulary words related to the topic: "${topic}". For each word, provide its definite article (der, die, or das), its Vietnamese meaning, and a simple German example sentence.`;
    
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        word: { type: Type.STRING, description: "The German word." },
                        article: { type: Type.STRING, description: "The definite article (der, die, das)." },
                        meaning: { type: Type.STRING, description: "The Vietnamese meaning of the word." },
                        example: { type: Type.STRING, description: "A simple German sentence using the word." },
                    },
                    required: ["word", "article", "meaning", "example"]
                }
            }
        }
    });

    try {
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse as VocabularyItem[];
    } catch (e) {
        console.error("Error parsing vocabulary JSON:", e);
        return [];
    }
};

export const getDictionaryWords = async (level: string): Promise<VocabularyItem[]> => {
    const model = 'gemini-2.5-flash';
    const prompt = `Generate a list of 25 common German vocabulary words for the CEFR level: "${level}". For each word, provide its definite article (der, die, or das), its Vietnamese meaning, and a simple German example sentence.`;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        word: { type: Type.STRING, description: "The German word." },
                        article: { type: Type.STRING, description: "The definite article (der, die, das)." },
                        meaning: { type: Type.STRING, description: "The Vietnamese meaning of the word." },
                        example: { type: Type.STRING, description: "A simple German sentence using the word." },
                    },
                    required: ["word", "article", "meaning", "example"]
                }
            }
        }
    });
    
    try {
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse as VocabularyItem[];
    } catch (e) {
        console.error("Error parsing dictionary JSON:", e);
        return [];
    }
};


export const generateExercise = async (topic: string): Promise<Exercise | null> => {
    const model = 'gemini-2.5-flash';
    const prompt = `Create a single German "fill-in-the-blank" exercise based on the topic: "${topic}". The question should have one blank represented by "___". Provide the correct word for the blank as the answer.`;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, description: "Should be 'fill-in-the-blank'." },
                    question: { type: Type.STRING, description: "The question with a blank (___)." },
                    answer: { type: Type.STRING, description: "The correct word for the blank." },
                },
                required: ["type", "question", "answer"]
            }
        }
    });
    
    try {
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse as Exercise;
    } catch (e) {
        console.error("Error parsing exercise JSON:", e);
        return null;
    }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
    const model = "gemini-2.5-flash-preview-tts";
    try {
        const response = await ai.models.generateContent({
            model,
            contents: [{ parts: [{ text: text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Puck' }, // A German-sounding voice
                    },
                },
            },
        });
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;
    } catch (error) {
        console.error("Error generating speech:", error);
        return null;
    }
};

export const getListeningPractice = async (level: string): Promise<ListeningConversation[]> => {
    const model = 'gemini-2.5-flash';
    const prompt = `Generate a list of 20 simple German dialogues for CEFR level ${level}. Each dialogue must be a short, realistic conversation between exactly two speakers (e.g., Sprecher A and Sprecher B).
For each dialogue, provide:
1. A short, descriptive "title" in German.
2. The full "script", with each line prefixed by the speaker's name (e.g., "Anna: Hallo, wie geht's?").
3. A complete "translationVI" of the entire dialogue into Vietnamese.`;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        script: { type: Type.STRING },
                        translationVI: { type: Type.STRING },
                    },
                    required: ["title", "script", "translationVI"]
                }
            }
        }
    });

    try {
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse as ListeningConversation[];
    } catch (e) {
        console.error("Error parsing listening practice JSON:", e);
        return [];
    }
};

export const generateDialogueSpeech = async (script: string): Promise<string | null> => {
    const model = "gemini-2.5-flash-preview-tts";
    const speakerRegex = /^([^:]+):/gm;
    const matches = script.match(speakerRegex);
    
    const speakers = matches ? [...new Set(matches)].map(s => s.slice(0, -1).trim()) : [];

    try {
        let response;
        if (speakers.length >= 2) {
            const firstSpeaker = speakers[0];
            const secondSpeaker = speakers[1];
            const voices = ['Kore', 'Puck']; 

            response = await ai.models.generateContent({
                model,
                contents: [{ parts: [{ text: `TTS the following conversation:\n${script}` }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        multiSpeakerVoiceConfig: {
                            speakerVoiceConfigs: [
                                { speaker: firstSpeaker, voiceConfig: { prebuiltVoiceConfig: { voiceName: voices[0] } } },
                                { speaker: secondSpeaker, voiceConfig: { prebuiltVoiceConfig: { voiceName: voices[1] } } }
                            ]
                        }
                    }
                }
            });
        } else {
            response = await ai.models.generateContent({
                model,
                contents: [{ parts: [{ text: script }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: 'Puck' },
                        },
                    },
                },
            });
        }

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;
    } catch (error) {
        console.error("Error generating dialogue speech:", error);
        return null;
    }
};

export const getReadingPractice = async (level: string): Promise<ReadingText | null> => {
    const model = 'gemini-2.5-flash';
    const prompt = `Generate a single, short German reading text for CEFR level ${level}.
Provide the following:
1. A short, descriptive "title" in German.
2. The German "textDE" (between 50 and 150 words).
3. A "vocabulary" list of 5-7 key German words from the text, each with its Vietnamese "meaning".
4. A complete "translationVI" of the entire text into Vietnamese.`;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    textDE: { type: Type.STRING },
                    vocabulary: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                word: { type: Type.STRING },
                                meaning: { type: Type.STRING },
                            },
                            required: ["word", "meaning"]
                        }
                    },
                    translationVI: { type: Type.STRING },
                },
                required: ["title", "textDE", "vocabulary", "translationVI"]
            }
        }
    });

    try {
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse as ReadingText;
    } catch (e) {
        console.error("Error parsing reading practice JSON:", e);
        return null;
    }
};
