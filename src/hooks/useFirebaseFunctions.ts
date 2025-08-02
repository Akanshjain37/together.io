import { httpsCallable } from 'firebase/functions';
import { functions } from '../lib/firebase';

export const useFirebaseFunctions = () => {
  const callAgentFunction = httpsCallable(functions, 'voiceAgent');

  const callAgent = async (transcript: string) => {
    try {
      const result = await callAgentFunction({ transcript });
      
      if (!result || typeof result !== 'object' || !('data' in result)) {
        throw new Error('Invalid response from agent');
      }

      const data = result.data as any;
      
      if (!data.audio) {
        throw new Error('No audio response received');
      }

      return {
        audio: data.audio as string,
        transcript: data.transcript as string,
        claudeResponse: data.claudeResponse as string,
      };
    } catch (error) {
      console.error('Error calling agent function:', error);
      throw error;
    }
  };

  return {
    callAgent,
  };
}; 