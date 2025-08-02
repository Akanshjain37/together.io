import { httpsCallable } from 'firebase/functions';
import { functions } from '../lib/firebase';

export const useFirebaseFunctions = () => {
  const callAgentFunction = httpsCallable(functions, 'agentCall');

  const callAgent = async (transcript: string) => {
    try {
      const result = await callAgentFunction({ transcript });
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