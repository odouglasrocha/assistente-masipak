-- Tornar user_id nullable nas tabelas (sem autenticação)
ALTER TABLE public.diagnostic_sessions ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.maintenance_history ALTER COLUMN user_id DROP NOT NULL;

-- Remover RLS políticas baseadas em autenticação 
DROP POLICY IF EXISTS "Usuários veem apenas suas sessões" ON public.diagnostic_sessions; 
DROP POLICY IF EXISTS "Usuários criam suas próprias sessões" ON public.diagnostic_sessions; 
DROP POLICY IF EXISTS "Usuários atualizam suas próprias sessões" ON public.diagnostic_sessions; 
DROP POLICY IF EXISTS "Usuários veem mensagens de suas sessões" ON public.diagnostic_messages; 
DROP POLICY IF EXISTS "Usuários criam mensagens em suas sessões" ON public.diagnostic_messages; 
DROP POLICY IF EXISTS "Usuários veem apenas seu histórico" ON public.maintenance_history; 
DROP POLICY IF EXISTS "Usuários criam seu próprio histórico" ON public.maintenance_history; 
 
-- Criar políticas públicas 
CREATE POLICY "Permitir acesso público às sessões" 
ON public.diagnostic_sessions FOR ALL 
USING (true) 
WITH CHECK (true); 
 
CREATE POLICY "Permitir acesso público às mensagens" 
ON public.diagnostic_messages FOR ALL 
USING (true) 
WITH CHECK (true); 
 
CREATE POLICY "Permitir acesso público ao histórico" 
ON public.maintenance_history FOR ALL 
USING (true) 
WITH CHECK (true); 
 
-- Limpar dados existentes de componentes 
DELETE FROM public.components; 
 
-- Inserir todos os componentes visíveis na máquina Masipak (usando apenas tipos existentes) 
INSERT INTO public.components (machine_model, name, type, description, part_number) VALUES 
-- VS 300 - Componentes principais 
('VS_300', 'Motor Principal', 'motor', 'Motor de acionamento principal da máquina', 'MP-300-01'), 
('VS_300', 'Correia de Transmissão', 'correia', 'Correia responsável pela transmissão de força', 'CT-300-02'), 
('VS_300', 'Faca de Corte Superior', 'faca', 'Faca de corte vertical superior', 'FC-300-03'), 
('VS_300', 'Faca de Corte Inferior', 'faca', 'Faca de corte vertical inferior', 'FC-300-04'), 
('VS_300', 'Mordente Superior', 'mordente', 'Mordente de selagem superior', 'MS-300-05'), 
('VS_300', 'Mordente Inferior', 'mordente', 'Mordente de selagem inferior', 'MS-300-06'), 
('VS_300', 'Rolete de Tração Superior', 'outro', 'Rolete superior para tração do filme', 'RT-300-07'), 
('VS_300', 'Rolete de Tração Inferior', 'outro', 'Rolete inferior para tração do filme', 'RT-300-08'), 
('VS_300', 'Sensor Fotocélula', 'sensor', 'Sensor para detecção de marca de registro', 'SF-300-09'), 
('VS_300', 'Sistema Pneumático', 'cilindro', 'Conjunto pneumático de acionamento', 'SP-300-10'), 
('VS_300', 'Painel de Controle', 'outro', 'Painel de controle e comandos', 'PC-300-11'), 
('VS_300', 'Encoder', 'sensor', 'Encoder de posição e velocidade', 'EN-300-12'), 
('VS_300', 'Bobina Desenroladora', 'outro', 'Sistema de desenrolamento do filme', 'BD-300-13'), 
('VS_300', 'Guia de Filme Lateral Esquerda', 'outro', 'Guia lateral esquerda para centralização do filme', 'GL-300-14'), 
('VS_300', 'Guia de Filme Lateral Direita', 'outro', 'Guia lateral direita para centralização do filme', 'GR-300-15'), 
('VS_300', 'Tensor de Filme', 'outro', 'Sistema de tensionamento do filme', 'TF-300-16'), 
('VS_300', 'Formador de Saco', 'outro', 'Dispositivo formador do envelope', 'FS-300-17'), 
('VS_300', 'Tubo Formador', 'outro', 'Tubo de formação do saco', 'TU-300-18'), 
('VS_300', 'Sistema de Dosagem', 'outro', 'Conjunto de dosagem do produto', 'SD-300-19'), 
('VS_300', 'Funil de Alimentação', 'outro', 'Funil para alimentação do produto', 'FA-300-20'), 
('VS_300', 'Cilindro Pneumático', 'cilindro', 'Cilindro de acionamento pneumático', 'CP-300-21'), 
 
-- VS 240 - Componentes principais 
('VS_240', 'Motor Principal', 'motor', 'Motor de acionamento principal da máquina', 'MP-240-01'), 
('VS_240', 'Correia de Transmissão', 'correia', 'Correia responsável pela transmissão de força', 'CT-240-02'), 
('VS_240', 'Faca de Corte Superior', 'faca', 'Faca de corte vertical superior', 'FC-240-03'), 
('VS_240', 'Faca de Corte Inferior', 'faca', 'Faca de corte vertical inferior', 'FC-240-04'), 
('VS_240', 'Mordente Superior', 'mordente', 'Mordente de selagem superior', 'MS-240-05'), 
('VS_240', 'Mordente Inferior', 'mordente', 'Mordente de selagem inferior', 'MS-240-06'), 
('VS_240', 'Rolete de Tração Superior', 'outro', 'Rolete superior para tração do filme', 'RT-240-07'), 
('VS_240', 'Rolete de Tração Inferior', 'outro', 'Rolete inferior para tração do filme', 'RT-240-08'), 
('VS_240', 'Sensor Fotocélula', 'sensor', 'Sensor para detecção de marca de registro', 'SF-240-09'), 
('VS_240', 'Sistema Pneumático', 'cilindro', 'Conjunto pneumático de acionamento', 'SP-240-10'), 
('VS_240', 'Painel de Controle', 'outro', 'Painel de controle e comandos', 'PC-240-11'), 
('VS_240', 'Encoder', 'sensor', 'Encoder de posição e velocidade', 'EN-240-12'), 
('VS_240', 'Bobina Desenroladora', 'outro', 'Sistema de desenrolamento do filme', 'BD-240-13'), 
('VS_240', 'Guia de Filme Lateral Esquerda', 'outro', 'Guia lateral esquerda para centralização do filme', 'GL-240-14'), 
('VS_240', 'Guia de Filme Lateral Direita', 'outro', 'Guia lateral direita para centralização do filme', 'GR-240-15'), 
('VS_240', 'Tensor de Filme', 'outro', 'Sistema de tensionamento do filme', 'TF-240-16'), 
('VS_240', 'Formador de Saco', 'outro', 'Dispositivo formador do envelope', 'FS-240-17'), 
('VS_240', 'Tubo Formador', 'outro', 'Tubo de formação do saco', 'TU-240-18'), 
('VS_240', 'Sistema de Dosagem', 'outro', 'Conjunto de dosagem do produto', 'SD-240-19'), 
('VS_240', 'Funil de Alimentação', 'outro', 'Funil para alimentação do produto', 'FA-240-20'), 
('VS_240', 'Cilindro Pneumático', 'cilindro', 'Cilindro de acionamento pneumático', 'CP-240-21');