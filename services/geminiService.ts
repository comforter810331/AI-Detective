
import { GoogleGenAI, Type } from "@google/genai";
import { type Language, type Story, type NPC, type ChatMessage } from '../types';

// For Vite-based projects, environment variables exposed to the client-side code
// MUST be prefixed with "VITE_" and accessed via `import.meta.env`.
const apiKey = import.meta.env.VITE_API_KEY;

// Export a flag to be used by the UI to check if the API key is set.
export const isApiKeyConfigured = !!apiKey;

// Conditionally initialize the AI client to prevent the app from crashing if the key is missing.
const ai = isApiKeyConfigured ? new GoogleGenAI({ apiKey }) : null;

// A helper function to ensure the AI client is available before making a call.
// This provides a clear error message if the key was not set.
function getAiInstance() {
    if (!ai) {
        throw new Error("VITE_API_KEY is not configured. Please set it in your environment variables.");
    }
    return ai;
}


const ZHTerminologyInstruction = '關於術語：對於竊盜等案件，請使用「犯人」一詞稱呼罪犯。對於謀殺或暴力攻擊等案件，可以使用「兇手」。';

const storySchema = {
    type: Type.OBJECT,
    properties: {
        background: {
            type: Type.STRING,
            description: "A detailed description of a suspenseful crime (e.g., murder, theft, kidnapping), including setting, time, and initial facts for the player detective. The text must end by stating the number of culprits, for example: 'The case has 1 culprit.' or 'The case has 2 culprits.'",
        },
        culpritCount: {
            type: Type.INTEGER,
            description: "The number of culprits, either 1 or 2. This must match the number of NPCs with isCulprit set to true.",
        },
        npcs: {
            type: Type.ARRAY,
            description: "An array of 5 to 10 non-player characters (NPCs).",
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING, description: "A unique identifier for the NPC, like 'npc-1'." },
                    name: { type: Type.STRING, description: "NPC's full name." },
                    background: { type: Type.STRING, description: "A short, public background for the player to see." },
                    isCulprit: { type: Type.BOOLEAN, description: "Whether this NPC is a culprit. The number of true values must match culpritCount." },
                    secretRole: { type: Type.STRING, description: "A detailed, hidden description of the NPC's true involvement, relationships, alibi, and knowledge. This is the source of truth for their answers." },
                },
                required: ["id", "name", "background", "isCulprit", "secretRole"],
            },
        },
    },
    required: ["background", "culpritCount", "npcs"],
};

export async function generateInitialStory(language: Language): Promise<Story> {
  const ai = getAiInstance();
  const langInstruction = language === 'zh' ? `請用繁體中文生成內容。${ZHTerminologyInstruction}` : 'Generate the content in English.';
  
  const prompt = `You are a creative writer for a detective game. Generate a complete, self-contained mystery story. The output must be a valid JSON object and nothing else. ${langInstruction} The theme should be a suspenseful case like a theft, murder, or kidnapping. The setting can be anywhere, modern or historical. Ensure the number of NPCs marked as culprits matches the 'culpritCount' value. Ensure each NPC has a unique ID starting with 'npc-'.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: storySchema,
    },
  });

  const storyJson = JSON.parse(response.text);
  return storyJson as Story;
}

export async function getNpcResponse(
  story: Story,
  npc: NPC,
  playerQuestion: string,
  conversationHistory: ChatMessage[],
  language: Language
): Promise<string> {
  const ai = getAiInstance();
  const langInstruction = language === 'zh' ? `請用繁體中文回答。${ZHTerminologyInstruction}` : 'Answer in English.';

  const systemInstruction = `You are an NPC in a detective game. Your name is ${npc.name}.
Your secret role and knowledge: "${npc.secretRole}".
The main story background is: "${story.background}".
${npc.storyUpdate ? `A recent event has occurred, and you have this new information or reaction: "${npc.storyUpdate}"` : ''}
You are speaking to a detective. You must answer their questions based ONLY on your secret role and any recent event updates.
DO NOT directly reveal who the culprit is, even if it's you. Provide subtle, indirect clues.
Keep your answers concise and in character. ${langInstruction}
The conversation so far:
${conversationHistory.map(m => `${m.sender}: ${m.text}`).join('\n')}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `The detective asks: "${playerQuestion}"`,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingBudget: 0 } // For faster responses
    },
  });

  return response.text;
}

export async function triggerRandomEvent(
  story: Story,
  language: Language
): Promise<Array<{npcId: string, update: string}>> {
  const ai = getAiInstance();
  const langInstruction = language === 'zh' ? `請用繁體中文生成內容。${ZHTerminologyInstruction}` : 'Generate the content in English.';

  const prompt = `You are the game master for a detective mystery.
The story is: "${story.background}".
The characters and their secrets are: ${JSON.stringify(story.npcs.map(n => ({name: n.name, role: n.secretRole})))}.

A new, unexpected event has just occurred to move the plot forward. This event must introduce a new piece of information or a contradiction that subtly exposes a flaw in a culprit's alibi, while also giving non-culprits new information to share.
Describe this new plot development in one sentence.
Then, provide a short update for EACH NPC describing their reaction or new knowledge related to this event.
The output must be a valid JSON object and nothing else, with the structure:
{
  "eventDescription": "A single sentence describing the event.",
  "npcUpdates": [ { "npcId": "...", "update": "..." } ]
}
Where 'npcId' is the original ID of the NPC.
${langInstruction}`;
  
  const eventSchema = {
    type: Type.OBJECT,
    properties: {
      eventDescription: { type: Type.STRING },
      npcUpdates: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            npcId: { type: Type.STRING },
            update: { type: Type.STRING }
          },
          required: ["npcId", "update"]
        }
      }
    },
    required: ["eventDescription", "npcUpdates"]
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: eventSchema,
    },
  });

  const eventData = JSON.parse(response.text);
  // We want to return an array that includes the main event description for context.
  // Let's prepend it as a 'system' update.
  return [
    { npcId: 'system-event', update: eventData.eventDescription },
    ...eventData.npcUpdates
  ];
}

export async function getChiefHint(
  story: Story,
  language: Language
): Promise<string> {
  const ai = getAiInstance();
  const langInstruction = language === 'zh' ? `請用繁體中文回答。${ZHTerminologyInstruction}` : 'Answer in English.';
  const culprits = story.npcs.filter(n => n.isCulprit).map(n => n.name).join(' and ');

  const systemInstruction = `You are a wise and helpful Police Chief in a detective game. The player is your detective, and they are struggling, having made several incorrect accusations.
Your goal is to provide a single, subtle hint to guide the detective without giving away the answer.
Speak in an encouraging but professional tone.
DO NOT mention any character names directly.
Instead, focus on a theme (e.g., "Perhaps money is not the only motive"), a location ("Re-examine the evidence found at the crime scene"), an inconsistency ("Someone's alibi seems too perfect"), or a type of relationship ("An old grudge can be a powerful thing") that the detective might be overlooking.
Keep the hint to one or two sentences. ${langInstruction}`;
  
  const prompt = `The case is about: "${story.background}". The secret truth is that ${culprits} did it. The detective needs a gentle nudge in the right direction. Give me a hint to pass to them.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      systemInstruction,
    },
  });

  return response.text;
}