import { httpsCallable } from 'firebase/functions';
import { functions } from '../lib/firebase';

export const useFirebaseFunctions = () => {
  const getSignedUrlFunction = httpsCallable(functions, 'getSignedUrl');

  const getSignedUrl = async (agentId: string) => {
    try {
      const result = await getSignedUrlFunction({ agentId });
      
      if (!result || typeof result !== 'object' || !('data' in result)) {
        throw new Error('Invalid response from function');
      }

      const responseData = result.data as any;
      
      if (!responseData.signedUrl) {
        throw new Error('No signed URL received');
      }

      return responseData.signedUrl as string;
    } catch (error) {
      console.error('Error getting signed URL:', error);
      throw error;
    }
  };

  return {
    getSignedUrl,
  };
}; 