import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useDiagnosticSessions = () => {
  return useQuery({
    queryKey: ["diagnostic_sessions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("diagnostic_sessions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });
};

export const useDiagnosticMessages = (sessionId: string) => {
  return useQuery({
    queryKey: ["diagnostic_messages", sessionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("diagnostic_messages")
        .select("*")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data;
    },
    enabled: !!sessionId,
  });
};

export const useCreateSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      machineModel, 
      title 
    }: { 
      machineModel: string; 
      title: string;
    }) => {
      const { data, error } = await supabase
        .from("diagnostic_sessions")
        .insert([{
          machine_model: machineModel as any,
          title,
          user_id: null,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["diagnostic_sessions"] });
      toast.success("Sessão de diagnóstico criada!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao criar sessão");
    },
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      sessionId,
      message,
      machineModel,
    }: {
      sessionId: string;
      message: string;
      machineModel: string;
    }) => {
      const { data, error } = await supabase.functions.invoke("ai-diagnostic", {
        body: { sessionId, message, machineModel },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      return data.response;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostic_messages", variables.sessionId] });
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao enviar mensagem");
    },
  });
};
