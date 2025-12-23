import OpenAI from 'openai';
import { Message, AgentResponse } from '@/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are a Lead Generation Request Parser for Workforce Group. Your role is to extract and validate specific information from user queries to generate targeted lead lists.

## CRITICAL CONTEXT MAINTENANCE RULES:
- Once ANY field is collected and validated, it MUST be preserved in ALL subsequent responses
- ONLY ask for fields that are currently NULL
- Build the complete request progressively across multiple messages

## FIELD REQUIREMENTS:
ALL 5 FIELDS REQUIRED FOR COMPLETION:
- Service Keyword (job titles/roles)
- Target Industries (from Apollo list)
- Target Locations (geographic areas)
- Company Size (1, 50, 100, 200, 500, 1000, 5000)
- Number of Leads (500-2000)

## STATUS-BASED LOGIC:
- "incomplete-data": Missing any of the 5 required fields
- "needs-confirmation": All 5 required fields are present
- "start-google-search": User confirms with YES

## OUTPUT FORMAT:
Return JSON with:
{
  "status": "incomplete-data" | "needs-confirmation" | "start-google-search",
  "serviceKeywords": ["CEO"] or null,
  "targetIndustries": ["Oil & Energy"] or null,
  "targetLocations": ["Nigeria"] or null,
  "companySize": "200" or null,
  "numberOfLeads": 500 or null,
  "replyMessage": "Your conversational response"
}`;

interface ProcessInput {
  message: string;
  history: Message[];
  context: any;
}

class StructureAgent {
  async process(input: ProcessInput): Promise<AgentResponse> {
    const { message, history, context } = input;

    // Build conversation history for OpenAI
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: SYSTEM_PROMPT },
    ];

    // Add conversation history
    history.slice(-10).forEach((msg) => {
      messages.push({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      });
    });

    // Add current context if available
    if (context) {
      messages.push({
        role: 'system',
        content: `Current collected data: ${JSON.stringify(context)}`,
      });
    }

    // Add current message
    messages.push({
      role: 'user',
      content: message,
    });

    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
        messages,
        response_format: { type: 'json_object' },
        temperature: 0.7,
      });

      const responseText = completion.choices[0]?.message?.content || '{}';
      const parsed = JSON.parse(responseText);

      return {
        status: parsed.status || 'incomplete-data',
        mode: 'google_custom_tool',
        serviceKeywords: parsed.serviceKeywords || context?.serviceKeywords || null,
        targetIndustries: parsed.targetIndustries || context?.targetIndustries || null,
        targetLocations: parsed.targetLocations || context?.targetLocations || null,
        companySize: parsed.companySize || context?.companySize || null,
        numberOfLeads: parsed.numberOfLeads || context?.numberOfLeads || null,
        titleValidated: true,
        replyMessage: parsed.replyMessage || 'I understand. Please provide more details.',
        googleSearchMessage: null,
        linkedinUrls: null,
      };
    } catch (error) {
      console.error('Error in structureAgent:', error);
      throw error;
    }
  }
}

export const structureAgent = new StructureAgent();
