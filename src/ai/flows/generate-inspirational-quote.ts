'use server';

/**
 * @fileOverview Generates an inspirational quote based on themes of faith and hope.
 *
 * - generateInspirationalQuote - A function that generates an inspirational quote.
 * - InspirationalQuoteOutput - The return type for the generateInspirationalQuote function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InspirationalQuoteOutputSchema = z.object({
  quote: z.string().describe('An inspirational quote.'),
});
export type InspirationalQuoteOutput = z.infer<typeof InspirationalQuoteOutputSchema>;

export async function generateInspirationalQuote(): Promise<InspirationalQuoteOutput> {
  return generateInspirationalQuoteFlow();
}

const prompt = ai.definePrompt({
  name: 'inspirationalQuotePrompt',
  output: {schema: InspirationalQuoteOutputSchema},
  prompt: `You are a Catholic priest offering spiritual guidance. Generate an inspirational quote that reflects themes of faith, life worries, and hope, similar to those found in the book "Kape’t Pandesal". The quote should be concise and suitable for daily reflection. Do not include any speaker or attribution.`,
});

const generateInspirationalQuoteFlow = ai.defineFlow({
  name: 'generateInspirationalQuoteFlow',
  outputSchema: InspirationalQuoteOutputSchema,
}, async () => {
  const {output} = await prompt({});
  return output!;
});
