import { useState, useEffect } from 'react';
import { fetchConversations, extractData } from '../lib/api';

export const useConversations = (userId: string) => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [extractingId, setExtractingId] = useState<string | null>(null);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const data = await fetchConversations(userId);
      setConversations(data);
    } catch (error) {
      console.error("Failed to fetch conversations", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      loadConversations();
    }
  }, [userId]);

  const handleExtract = async (conversationId: string) => {
    setExtractingId(conversationId);
    try {
      await extractData(conversationId);
      // Reload to get updated timestamps and counts
      await loadConversations();
    } catch (error: any) {
      console.error("Failed to extract data", error);
      const errorMsg = error.response?.data?.detail || "Failed to extract data. Please try again.";
      alert(errorMsg);
    } finally {
      setExtractingId(null);
    }
  };

  return { conversations, loading, extractingId, handleExtract };
};
