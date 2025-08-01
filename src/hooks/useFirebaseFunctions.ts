import { httpsCallable } from 'firebase/functions';
import { functions } from '../lib/firebase';

export const useFirebaseFunctions = () => {
  const callAgentFunction = httpsCallable(functions, 'agentCall');

  const callAgent = async (audioBlob: Blob) => {
    try {
      // Convert blob to base64
      const arrayBuffer = await audioBlob.arrayBuffer();
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
      
      const result = await callAgentFunction({ audio: base64Audio });
      return result.data;
    } catch (error) {
      console.error('Error calling agent function:', error);
      throw error;
    }
  };

  return {
    callAgent,
  };
}; 