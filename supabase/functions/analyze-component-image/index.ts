/// <reference path="../types/deno-remote.d.ts" />
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64 } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY não configurada');
    }

    console.log('Analyzing component image with AI...');

    // Chamar Lovable AI com visão
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Você é um especialista em máquinas de embalagem Masipak VS 300 e VS 240.

Analise esta imagem e identifique qual componente da máquina está sendo mostrado.

Componentes possíveis:
- Correia de Transmissão
- Motor Principal
- Faca de Corte
- Mordente
- Sensor de Filme
- Rolete de Tração
- Sistema Pneumático
- Painel de Controle
- Sistema de Selagem
- Alimentador de Filme

Responda APENAS com o nome do componente identificado, sem explicações adicionais. Se não conseguir identificar com certeza, responda "Componente não identificado".`
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64
                }
              }
            ]
          }
        ],
        temperature: 0.3,
        max_tokens: 100,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);
      throw new Error(`Erro na IA: ${response.status}`);
    }

    const data = await response.json();
    const identifiedComponent = data.choices[0].message.content.trim();

    console.log('Component identified:', identifiedComponent);

    return new Response(
      JSON.stringify({ 
        component: identifiedComponent,
        success: true
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in analyze-component-image:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        success: false
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});