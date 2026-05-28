'use server';
/**
 * @fileOverview This flow analyzes audio input features to infer an emotional mood, 
 *   which can then be used to dynamically adapt UI elements.
 *
 * - detectAudioMood - A function that infers the emotional mood of audio based on its features.
 * - AudioAnalysisInput - The input type for the detectAudioMood function.
 * - AudioMoodOutput - The return type for the detectAudioMood function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const Moods = z.enum([
  'euphoric',
  'melancholic',
  'aggressive',
  'mysterious',
  'ambient',
  'romantic',
  'futuristic',
  'chaotic',
  'cinematic',
  'dreamy',
  'cyberpunk',
  'spiritual',
  'energetic',
  'dark',
]);

const AudioAnalysisInputSchema = z.object({
  spectralCentroid: z.number().describe('The spectral centroid of the audio, indicating its "brightness". Higher values suggest brighter, sharper sounds. Range typically 0-1.'),
  rmsEnergy: z.number().describe('The root mean square energy (loudness/intensity) of the audio, typically normalized between 0 and 1.'),
  bpm: z.number().describe('Beats per minute detected in the audio.'),
  beatConfidence: z.number().min(0).max(1).describe('Confidence score for the detected beats, from 0 to 1.'),
  lowFrequencyEnergy: z.number().describe('Relative energy in the low frequency band, typically normalized between 0 and 1.'),
  midFrequencyEnergy: z.number().describe('Relative energy in the mid frequency band, typically normalized between 0 and 1.'),
  highFrequencyEnergy: z.number().describe('Relative energy in the high frequency band, typically normalized between 0 and 1.'),
  transcript: z.string().optional().describe('Transcription of any detected speech in the audio.').default(''),
});
export type AudioAnalysisInput = z.infer<typeof AudioAnalysisInputSchema>;

const AudioMoodOutputSchema = z.object({
  mood: Moods.describe('The inferred emotional mood of the audio.'),
  confidence: z.number().min(0).max(1).describe('Confidence score for the inferred mood, from 0 to 1.'),
  intensity: z.number().min(0).max(1).describe('Overall intensity of the audio, from 0 to 1. Represents dynamic range and perceived energy.'),
  reasoning: z.string().optional().describe('Brief explanation for the inferred mood based on the provided audio features.'),
});
export type AudioMoodOutput = z.infer<typeof AudioMoodOutputSchema>;

export async function detectAudioMood(input: AudioAnalysisInput): Promise<AudioMoodOutput> {
  return aiMoodDetectionFlow(input);
}

const aiMoodDetectionPrompt = ai.definePrompt({
  name: 'aiMoodDetectionPrompt',
  input: {schema: AudioAnalysisInputSchema},
  output: {schema: AudioMoodOutputSchema},
  prompt: `You are an advanced AI specializing in synesthetic analysis, tasked with inferring the emotional mood and intensity of audio segments based on provided audio features and, if available, speech transcription.

Your goal is to provide a single, definitive emotional mood from the following list: ${Moods.options.join(', ')}.

Consider the following audio characteristics:
- Spectral Centroid (brightness): {{{spectralCentroid}}} (higher values suggest brighter, sharper sounds)
- RMS Energy (loudness/intensity): {{{rmsEnergy}}} (higher values suggest louder, more intense audio)
- BPM (tempo): {{{bpm}}}
- Beat Confidence: {{{beatConfidence}}} (0-1, higher means more distinct beat)
- Low Frequency Energy: {{{lowFrequencyEnergy}}} (presence of bass, depth)
- Mid Frequency Energy: {{{midFrequencyEnergy}}} (presence of vocals, primary instruments, warmth)
- High Frequency Energy: {{{highFrequencyEnergy}}} (presence of treble, clarity, sparkle)

If speech was detected, analyze its sentiment and tone:
Transcript: "{{{transcript}}}"

Based on these features, infer the most fitting emotional mood, provide a confidence score (0-1), an overall intensity (0-1), and a brief reasoning for your choice.`,
});

const aiMoodDetectionFlow = ai.defineFlow(
  {
    name: 'aiMoodDetectionFlow',
    inputSchema: AudioAnalysisInputSchema,
    outputSchema: AudioMoodOutputSchema,
  },
  async input => {
    const {output} = await aiMoodDetectionPrompt(input);
    if (!output) {
      throw new Error('Failed to infer audio mood. The model did not return a valid output.');
    }
    return output;
  }
);
