-- DROP tabelas antigas do sistema de programação
DROP TABLE IF EXISTS public.solutions CASCADE;
DROP TABLE IF EXISTS public.user_progress CASCADE;
DROP TABLE IF EXISTS public.problems CASCADE;
DROP TABLE IF EXISTS public.user_stats CASCADE;
DROP TYPE IF EXISTS public.difficulty_level CASCADE;
DROP TYPE IF EXISTS public.problem_category CASCADE;
DROP TYPE IF EXISTS public.solution_status CASCADE;

-- Enums para novo sistema
CREATE TYPE public.machine_model AS ENUM ('VS_300', 'VS_240');
CREATE TYPE public.component_type AS ENUM ('correia', 'faca', 'mordente', 'motor', 'sensor', 'cilindro', 'outro');
CREATE TYPE public.problem_severity AS ENUM ('baixa', 'media', 'alta', 'critica');
CREATE TYPE public.message_role AS ENUM ('user', 'assistant', 'system');

-- Tabela de modelos de máquina
CREATE TABLE public.machine_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model machine_model NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  specifications JSONB,
  manual_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de componentes
CREATE TABLE public.components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  machine_model machine_model NOT NULL,
  name TEXT NOT NULL,
  type component_type NOT NULL,
  part_number TEXT,
  description TEXT NOT NULL,
  maintenance_interval_hours INTEGER,
  replacement_steps TEXT[],
  common_issues TEXT[],
  image_url TEXT,
  specifications JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de soluções conhecidas
CREATE TABLE public.solutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  machine_model machine_model NOT NULL,
  component_id UUID REFERENCES public.components(id),
  title TEXT NOT NULL,
  problem_description TEXT NOT NULL,
  solution_steps TEXT[] NOT NULL,
  severity problem_severity NOT NULL,
  keywords TEXT[] NOT NULL,
  estimated_time_minutes INTEGER,
  tools_required TEXT[],
  safety_warnings TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de sessões de diagnóstico
CREATE TABLE public.diagnostic_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  machine_model machine_model NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'em_andamento',
  severity problem_severity,
  resolved BOOLEAN DEFAULT false,
  solution_id UUID REFERENCES public.solutions(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de mensagens de diagnóstico (chat)
CREATE TABLE public.diagnostic_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.diagnostic_sessions(id) ON DELETE CASCADE,
  role message_role NOT NULL,
  content TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de histórico de manutenção
CREATE TABLE public.maintenance_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  machine_model machine_model NOT NULL,
  component_id UUID REFERENCES public.components(id),
  action TEXT NOT NULL,
  notes TEXT,
  performed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.machine_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.components ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies - machine_models e components são públicos
CREATE POLICY "Modelos de máquinas são visíveis para todos"
  ON public.machine_models FOR SELECT
  USING (true);

CREATE POLICY "Componentes são visíveis para todos"
  ON public.components FOR SELECT
  USING (true);

CREATE POLICY "Soluções são visíveis para todos"
  ON public.solutions FOR SELECT
  USING (true);

-- RLS Policies - diagnostic_sessions
CREATE POLICY "Usuários veem apenas suas sessões"
  ON public.diagnostic_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários criam suas próprias sessões"
  ON public.diagnostic_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários atualizam suas próprias sessões"
  ON public.diagnostic_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies - diagnostic_messages
CREATE POLICY "Usuários veem mensagens de suas sessões"
  ON public.diagnostic_messages FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.diagnostic_sessions
    WHERE id = diagnostic_messages.session_id
    AND user_id = auth.uid()
  ));

CREATE POLICY "Usuários criam mensagens em suas sessões"
  ON public.diagnostic_messages FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.diagnostic_sessions
    WHERE id = diagnostic_messages.session_id
    AND user_id = auth.uid()
  ));

-- RLS Policies - maintenance_history
CREATE POLICY "Usuários veem apenas seu histórico"
  ON public.maintenance_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários criam seu próprio histórico"
  ON public.maintenance_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Inserir dados iniciais
INSERT INTO public.machine_models (model, name, description, specifications) VALUES
('VS_300', 'Masipak VS 300', 'Máquina de embalagem vertical de alta performance para produtos sólidos', '{"capacidade_producao": "até 300 pacotes/min", "largura_filme": "220-520mm", "comprimento_pacote": "80-350mm"}'::jsonb),
('VS_240', 'Masipak VS 240', 'Máquina de embalagem vertical compacta para pequenas e médias produções', '{"capacidade_producao": "até 240 pacotes/min", "largura_filme": "180-420mm", "comprimento_pacote": "70-300mm"}'::jsonb);

-- Inserir componentes comuns
INSERT INTO public.components (machine_model, name, type, part_number, description, maintenance_interval_hours, common_issues) VALUES
('VS_300', 'Correia Transportadora Principal', 'correia', 'CTP-VS300-01', 'Correia de alta resistência para transporte contínuo de produtos', 2000, ARRAY['Desgaste irregular', 'Desalinhamento', 'Tensão incorreta', 'Ruído excessivo']),
('VS_300', 'Faca de Corte Vertical', 'faca', 'FCV-VS300-02', 'Lâmina de aço temperado para corte preciso do filme', 500, ARRAY['Perda de afiação', 'Corte irregular', 'Quebra da lâmina', 'Desalinhamento']),
('VS_300', 'Mordente de Selagem Superior', 'mordente', 'MSS-VS300-03', 'Sistema de mordente aquecido para selagem hermética', 1000, ARRAY['Temperatura irregular', 'Selagem fraca', 'Resíduo acumulado', 'Aquecimento lento']),
('VS_240', 'Correia Transportadora Principal', 'correia', 'CTP-VS240-01', 'Correia para transporte de produtos em linha compacta', 2000, ARRAY['Desgaste prematuro', 'Patinação', 'Tensão inadequada']),
('VS_240', 'Faca de Corte Transversal', 'faca', 'FCT-VS240-02', 'Lâmina para corte transversal do filme de embalagem', 500, ARRAY['Corte imperfeito', 'Desgaste rápido', 'Quebra']),
('VS_240', 'Mordente de Selagem Lateral', 'mordente', 'MSL-VS240-03', 'Mordente lateral para vedação das embalagens', 1000, ARRAY['Selagem incompleta', 'Superaquecimento', 'Pressão irregular']);

-- Inserir soluções conhecidas
INSERT INTO public.solutions (machine_model, title, problem_description, solution_steps, severity, keywords, estimated_time_minutes, tools_required) VALUES
('VS_300', 'Correia Patinando Durante Operação', 'A correia transportadora está patinando, causando interrupção no fluxo de produção', 
  ARRAY[
    '1. Desligue a máquina e trave o sistema de segurança',
    '2. Verifique a tensão da correia usando o tensômetro',
    '3. Ajuste os parafusos tensores até atingir 50-60N de tensão',
    '4. Verifique se há desgaste ou danos na correia',
    '5. Limpe os roletes de sujeira ou resíduos',
    '6. Teste em modo manual antes de retomar produção'
  ],
  'media',
  ARRAY['correia', 'patinação', 'tensão', 'transporte', 'parada'],
  30,
  ARRAY['Tensômetro', 'Chave Allen 6mm', 'Pano para limpeza', 'Lubrificante']
),
('VS_300', 'Faca de Corte Não Sela Completamente', 'O corte está irregular e a embalagem não veda corretamente',
  ARRAY[
    '1. Desligue a máquina completamente',
    '2. Remova a proteção da faca',
    '3. Verifique o estado da lâmina - se estiver cega, substitua',
    '4. Limpe resíduos acumulados na área de corte',
    '5. Ajuste a pressão de corte para 5-7 bar',
    '6. Verifique alinhamento usando gabarito',
    '7. Teste com filme de amostra antes de produzir'
  ],
  'alta',
  ARRAY['faca', 'corte', 'selagem', 'lâmina', 'vedação'],
  45,
  ARRAY['Chave de fenda', 'Lâmina nova', 'Álcool isopropílico', 'Gabarito de alinhamento']
);
