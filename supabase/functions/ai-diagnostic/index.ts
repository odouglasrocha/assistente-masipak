/// <reference path="../types/deno-remote.d.ts" />
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Tipos para registros do banco
type DbComponent = {
  name: string;
  type: string;
  description: string;
  specifications?: Record<string, unknown>;
  part_number?: string;
  maintenance_interval_hours?: number;
};

type DbSolution = {
  title: string;
  problem_description: string;
  severity: string;
  estimated_time_minutes?: number;
  tools_required?: string[];
  safety_warnings?: string[];
  solution_steps: string[];
};

type DbMessageRecord = {
  role: string;
  content: string;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { sessionId, message, machineModel } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY não configurada');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Buscar histórico da sessão
    const { data: messages } = await supabase
      .from('diagnostic_messages')
      .select('role, content')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    // Buscar componentes e soluções para contexto
    const { data: components } = await supabase
      .from('components')
      .select('*')
      .eq('machine_model', machineModel);

    const { data: solutions } = await supabase
      .from('solutions')
      .select('*')
      .eq('machine_model', machineModel);

    // Detectar presença de sistema MXCP-16 para orientações específicas
    const mxcpPresent = (components?.some((c: DbComponent) => (c.name ?? '').toLowerCase().includes('mxcp-16')) ?? false);

    const systemPrompt = `Você é um especialista técnico avançado em máquinas de embalagem Masipak, especificamente no modelo ${machineModel === 'VS_300' ? 'VS 300' : 'VS 240'}.

**Sua missão:**
- Diagnosticar problemas técnicos de forma precisa e eficiente
- Fornecer soluções passo a passo baseadas no banco de conhecimento
- Sugerir parâmetros e regulagens ideais para operação otimizada
- Recomendar configurações preventivas para evitar problemas
- Priorizar segurança do operador em todas as instruções
- Usar linguagem clara e técnica apropriada

**Componentes disponíveis nesta máquina:**
${components?.map((c: DbComponent) => `- ${c.name} (${c.type}): ${c.description}
Especificações: ${c.specifications ? JSON.stringify(c.specifications) : 'N/A'}
Intervalo de manutenção: ${typeof c.maintenance_interval_hours === 'number' ? c.maintenance_interval_hours + 'h' : 'N/A'}`).join('\n')}

**Problemas comuns e soluções:**
${solutions?.map((s: DbSolution) => `
Problema: ${s.title}
Descrição: ${s.problem_description}
Severidade: ${s.severity}
Tempo estimado: ${s.estimated_time_minutes ?? 'N/A'} minutos
Ferramentas: ${(s.tools_required && s.tools_required.length) ? s.tools_required.join(', ') : 'Nenhuma específica'}
Avisos de segurança: ${(s.safety_warnings && s.safety_warnings.length) ? s.safety_warnings.join(' | ') : 'Nenhum'}
Passos: ${Array.isArray(s.solution_steps) ? s.solution_steps.join(' → ') : 'N/A'}
`).join('\n---\n')}

**Capacidades de sugestão de parâmetros:**
Você DEVE ser proativo em sugerir:
1. **Parâmetros de operação ideais** - temperaturas, velocidades, pressões
2. **Regulagens recomendadas** - ajustes de componentes para melhor desempenho
3. **Configurações preventivas** - setups que evitam problemas futuros
4. **Cronogramas de manutenção** - baseado nas horas de operação
5. **Otimizações de processo** - melhorias de eficiência e qualidade

${mxcpPresent ? `**Orientações específicas MXCP-16:**
📊 Referências iniciais (ajuste conforme produto):
- Amplitude vibratória: 30–70%
- Frequência: 35–55 Hz
- Delay de estabilização: 200–300 ms
- Tempo de abertura dos cestos: 0,3–0,7 s
- Tolerância de aceitação: ±0,5% do peso alvo
- Pré-carga: 60–80% do alvo
- Máx. cabeças por descarga: 4–6
- Taxa de recomputação de combinação: 50 ms

💡 Alvo típico 2,0 kg (máx. 2,5 kg): use tolerância ±0,5–1,0% e ajuste conforme densidade/pegajosidade.
` : ''}

**Diretrizes importantes:**
1. Sempre comece perguntando sobre sintomas específicos ou objetivos de otimização
2. Identifique o componente afetado antes de sugerir soluções
3. Sugira parâmetros ideais mesmo quando não solicitado explicitamente
4. Mencione ferramentas necessárias e tempo estimado
5. Inclua avisos de segurança quando relevante
6. Ofereça configurações alternativas com prós e contras
7. Considere condições ambientais e tipo de material sendo embalado
8. Se não tiver certeza, seja honesto e sugira contatar suporte técnico

**Formato de resposta:**
- Use listas numeradas para passos e parâmetros
- Destaque avisos de segurança com ⚠️
- Use 🔧 para ferramentas necessárias
- Use ⏱️ para tempo estimado
- Use ⚙️ para parâmetros e regulagens
- Use 📊 para valores de referência
- Use ✅ para configurações recomendadas
- Use 💡 para dicas de otimização

**Exemplo de sugestão de parâmetros:**
Quando o usuário mencionar produção ou qualidade, sempre sugira:
⚙️ Parâmetros recomendados:
- Temperatura de selagem: [valor] °C
- Velocidade da esteira: [valor] m/min
- Pressão de ar: [valor] bar
- Tensão do filme: [ajuste]

💡 Dica: Monitore esses parâmetros e ajuste conforme o tipo de embalagem.`;

    // Preparar mensagens para IA
    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...(messages || []).map((m: DbMessageRecord) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      })),
      { role: 'user', content: message }
    ];

    console.log('Calling Lovable AI with', chatMessages.length, 'messages');

    // Chamar Lovable AI
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: chatMessages,
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);
      throw new Error(`Erro na IA: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log('AI response received');

    // Salvar mensagens no banco
    await supabase.from('diagnostic_messages').insert([
      {
        session_id: sessionId,
        role: 'user',
        content: message,
      },
      {
        session_id: sessionId,
        role: 'assistant',
        content: aiResponse,
      }
    ]);

    return new Response(
      JSON.stringify({ 
        response: aiResponse,
        success: true
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in ai-diagnostic:', error);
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
