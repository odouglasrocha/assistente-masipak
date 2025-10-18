import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useMachines = () => {
  return useQuery({
    queryKey: ["machines"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("machine_models")
        .select("*")
        .order("model", { ascending: true });

      if (error) throw error;
      return data;
    },
  });
};

export const useComponents = (machineModel?: string) => {
  return useQuery({
    queryKey: ["components", machineModel],
    queryFn: async () => {
      let query = supabase.from("components").select("*");
      
      if (machineModel) {
        query = query.eq("machine_model", machineModel as any);
      }

      const { data, error } = await query.order("type", { ascending: true });

      if (error) throw error;
      return data;
    },
    enabled: !!machineModel,
  });
};

export const useSolutions = (machineModel?: string) => {
  return useQuery({
    queryKey: ["solutions", machineModel],
    queryFn: async () => {
      let query = supabase.from("solutions").select("*");
      
      if (machineModel) {
        query = query.eq("machine_model", machineModel as any);
      }

      const { data, error } = await query.order("severity", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!machineModel,
  });
};
