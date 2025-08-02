import { httpsCallable } from 'firebase/functions';
import { functions } from '../lib/firebase';

export const useFirebaseFunctions = () => {
  const callAgentFunction = httpsCallable(functions, 'voiceAgent');

  const getSignedUrl = async () => {
    try {
      const result = await callAgentFunction({ action: 'get_signed_url' });
      
      if (!result || typeof result !== 'object' || !('data' in result)) {
        throw new Error('Invalid response from function');
      }

      const responseData = result.data as any;
      
      if (!responseData.signedUrl) {
        throw new Error('No signed URL received');
      }

      return {
        signedUrl: responseData.signedUrl as string,
      };
    } catch (error) {
      console.error('Error getting signed URL:', error);
      throw error;
    }
  };

  return {
    getSignedUrl,
  };
}; 