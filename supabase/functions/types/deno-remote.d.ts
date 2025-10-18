// Ambient type declarations to satisfy TypeScript in IDE for Deno remote imports

declare module "https://deno.land/std@0.168.0/http/server.ts" {
  export function serve(
    handler: (req: Request) => Response | Promise<Response>,
    options?: any
  ): any;
}

declare module "https://esm.sh/@supabase/supabase-js@2" {
  export function createClient(url: string, key: string): any;
}

declare module "https://deno.land/x/xhr@0.1.0/mod.ts" {}


// Minimal global Deno declaration for IDE type-checking in edge functions
declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
};