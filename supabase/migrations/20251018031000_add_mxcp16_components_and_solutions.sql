-- Complementar sistema: Multicabeçote MXCP-16 e parâmetros de balanças
-- Usa apenas enums existentes (machine_model: VS_240, VS_300 | component_type existentes)

-- Componentes complementares (VS_240)
INSERT INTO public.components (machine_model, name, type, description, part_number, specifications)
VALUES
('VS_240', 'Sistema Multicabeçote de Pesagem MXCP-16', 'sensor', 'Sistema com 16 cabeças (células de carga) para pesagem de até 2,5 kg, integrado à linha Masipack. Ano 2001.', 'MXCP-16', '{"max_weight_kg": 2.5, "heads": 16, "year": 2001, "panel": "Allen-Bradley PanelView 550"}'::jsonb),
('VS_240', 'Esteira de Elevação', 'motor', 'Esteira para elevação e alimentação do silo vibratório do multicabeçote.', 'EL-250-01', '{"belt_speed_m_min": [10, 30]}'::jsonb),
('VS_240', 'Silo Vibratório', 'outro', 'Silo com vibração para alimentação uniforme das cabeças do multicabeçote.', 'SV-250-02', '{"vibration_amplitude_pct": [30, 70], "frequency_hz": [35, 55]}'::jsonb),
('VS_240', 'Allen-Bradley PanelView 550', 'outro', 'HMI para operação e parametrização do sistema de pesagem.', 'PV-550', '{"interface": "PanelView 550", "protocols": ["RS-232", "DH+"]}'::jsonb);

-- Componentes complementares (VS_300)
INSERT INTO public.components (machine_model, name, type, description, part_number, specifications)
VALUES
('VS_300', 'Sistema Multicabeçote de Pesagem MXCP-16', 'sensor', 'Sistema com 16 cabeças (células de carga) para pesagem de até 2,5 kg, integrado à linha Masipack. Ano 2001.', 'MXCP-16', '{"max_weight_kg": 2.5, "heads": 16, "year": 2001, "panel": "Allen-Bradley PanelView 550"}'::jsonb),
('VS_300', 'Esteira de Elevação', 'motor', 'Esteira para elevação e alimentação do silo vibratório do multicabeçote.', 'EL-300-01', '{"belt_speed_m_min": [10, 30]}'::jsonb),
('VS_300', 'Silo Vibratório', 'outro', 'Silo com vibração para alimentação uniforme das cabeças do multicabeçote.', 'SV-300-02', '{"vibration_amplitude_pct": [30, 70], "frequency_hz": [35, 55]}'::jsonb),
('VS_300', 'Allen-Bradley PanelView 550', 'outro', 'HMI para operação e parametrização do sistema de pesagem.', 'PV-550', '{"interface": "PanelView 550", "protocols": ["RS-232", "DH+"]}'::jsonb);

-- Soluções e sugestões de parâmetros (VS_240)
INSERT INTO public.solutions (machine_model, component_id, title, problem_description, solution_steps, severity, keywords, estimated_time_minutes, tools_required, safety_warnings)
VALUES
('VS_240', NULL, 'Calibração das balanças MXCP-16', 'Leituras inconsistentes ou drift de peso nas cabeças.',
 ARRAY[
  'Isolar vibração: desligar esteira e confirmar base estável',
  'Zerar tara individualmente: cabeça por cabeça com receptáculo vazio',
  'Calibrar com peso padrão: aplicar 1 kg/2 kg e registrar fator',
  'Validar repetibilidade com 10 leituras e média desvio < 0,5%',
  'Salvar parâmetros no PanelView 550 e documentar'
 ], 'media', ARRAY['calibração','tara','MXCP-16','balanças'], 45,
 ARRAY['Peso padrão certificado','Nível de bolha'], ARRAY['⚠️ Desenergizar vibração','⚠️ Evitar dedos nos cestos']
),
('VS_240', NULL, 'Vibração afeta pesagem', 'Oscilações do silo/estrutura alteram leitura das células de carga.',
 ARRAY[
  'Instalar/ajustar buchas/isoladores de vibração sob o silo',
  'Reduzir amplitude (30–50%) e ajustar frequência (35–45 Hz)',
  'Sincronizar pausa de vibração antes do pesagem (delay 200–300 ms)',
  'Verificar fixação mecânica e folgas em cabeças e chassi',
  'Revalidar estabilidade com amostra real'
 ], 'alta', ARRAY['vibração','estabilidade','silo','MXCP-16'], 60,
 ARRAY['Chaves de boca','Trena','Cronômetro'], ARRAY['⚠️ Travar mecânica antes de ajustes','⚠️ Usar EPI']
),
('VS_240', NULL, 'Fluxo irregular (bridging) no silo', 'Acúmulo/ponte de produto impede alimentação regular.',
 ARRAY[
  'Aumentar vibração do silo (amplitude 50–70%)',
  'Instalar raspadores/agitadores ou revestimento antiaderente',
  'Ajustar velocidade da esteira de elevação (15–25 m/min)',
  'Habilitar pré-carga nas cabeças com target 60–80% do peso',
  'Monitorar taxa de queda e ajustar conforme densidade'
 ], 'media', ARRAY['fluxo','bridging','silo','alimentação'], 40,
 ARRAY['Chave Allen','Raspador'], ARRAY['⚠️ Bloquear energias','⚠️ Evitar contato com produto em movimento']
),
('VS_240', NULL, 'Produtos pegajosos/pastosos', 'Produto adere nos cestos e atrasa descarte.',
 ARRAY[
  'Aplicar revestimento antiaderente nos cestos e funis',
  'Reduzir velocidade de descarte; abrir tempo 0,5–0,8 s',
  'Ativar modo lento e aumentar delay de estabilização (300–500 ms)',
  'Usar pré-carga menor (40–60%) e tolerância ±0,5–1,0%'
 ], 'media', ARRAY['antiaderente','pastoso','tempo de descarte'], 50,
 ARRAY['Kit de revestimento','Cronômetro'], ARRAY['⚠️ Limpar resíduos para evitar contaminação']
),
('VS_240', NULL, 'Interferência entre cabeças (crosstalk)', 'Pesagens próximas alteram leitura por acoplamento mecânico/eletrônico.',
 ARRAY[
  'Sequenciar pesagens em grupos alternados (ex.: 1,8,15 → 4,11)',
  'Aumentar delay entre leituras (50–100 ms)',
  'Revisar aterramento e blindagem dos cabos das células',
  'Ajustar filtro digital para suavização (média móvel 3–5 amostras)'
 ], 'alta', ARRAY['crosstalk','sequenciamento','aterramento','filtro'], 30,
 ARRAY['Multímetro','Chave de fenda'], ARRAY['⚠️ Cortar energia antes de mexer em fiação']
),
('VS_240', NULL, 'Otimização da combinação de cabeças', 'Peso final varia por seleção subótima de cabeças.',
 ARRAY[
  'Definir tolerância de aceitação ±0,5% do peso alvo',
  'Limitar nº máx. de cabeças por descarga (ex.: 4–6)',
  'Priorizar combinação por menor erro absoluto (nearest-sum)',
  'Atualizar taxa de recomputação a cada 50 ms'
 ], 'baixa', ARRAY['combinação','tolerância','algoritmo'], 20,
 ARRAY['Notebook para log'], ARRAY['⚠️ Testar com produto real']
),
('VS_240', NULL, 'Tempo de abertura/descarga fora de faixa', 'Cestos não abrem/fecham no tempo ideal.',
 ARRAY[
  'Ajustar atraso de abertura (120–250 ms) e tempo de abertura (0,3–0,7 s)',
  'Verificar atuadores/molas e limpeza dos mecanismos',
  'Sincronizar vibração para não interferir no descarte'
 ], 'media', ARRAY['tempo','abertura','descarga'], 30,
 ARRAY['Cronômetro','Lubrificante'], ARRAY['⚠️ Desligar máquina para manutenção']
),
('VS_240', NULL, 'Parâmetros recomendados por produto', 'Sugestões de setup para diferentes materiais (referência).',
 ARRAY[
  'Grãos: amplitude 40–60% | frequência 40–50 Hz | tolerância ±0,5% | tempo 0,4–0,6 s',
  'Pós: amplitude 30–45% | frequência 35–45 Hz | tolerância ±0,7% | tempo 0,5–0,8 s',
  'Líquidos viscosos: amplitude 30–40% | frequência 35–40 Hz | tolerância ±1,0% | tempo 0,6–0,9 s'
 ], 'baixa', ARRAY['setup','parâmetros','referência'], 25,
 ARRAY['Planilha de parâmetros'], ARRAY['⚠️ Ajustar conforme produto e embalagem']
);

-- Replicar soluções para VS_300 (sem component_id)
INSERT INTO public.solutions (machine_model, component_id, title, problem_description, solution_steps, severity, keywords, estimated_time_minutes, tools_required, safety_warnings)
SELECT 'VS_300', NULL, title, problem_description, solution_steps, severity, keywords, estimated_time_minutes, tools_required, safety_warnings
FROM public.solutions WHERE machine_model = 'VS_240' AND title IN (
 'Calibração das balanças MXCP-16',
 'Vibração afeta pesagem',
 'Fluxo irregular (bridging) no silo',
 'Produtos pegajosos/pastosos',
 'Interferência entre cabeças (crosstalk)',
 'Otimização da combinação de cabeças',
 'Tempo de abertura/descarga fora de faixa',
 'Parâmetros recomendados por produto'
);