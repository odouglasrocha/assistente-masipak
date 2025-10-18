-- Enum para dificuldade dos problemas
CREATE TYPE public.difficulty_level AS ENUM ('iniciante', 'intermediario', 'avancado');

-- Enum para categorias
CREATE TYPE public.problem_category AS ENUM ('algoritmos', 'estruturas_dados', 'matematica', 'strings', 'grafos', 'dinamica');

-- Enum para status de resolução
CREATE TYPE public.solution_status AS ENUM ('nao_iniciado', 'em_progresso', 'resolvido', 'revisado');

-- Tabela de problemas (catálogo público)
CREATE TABLE public.problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  difficulty difficulty_level NOT NULL,
  category problem_category NOT NULL,
  time_estimate INTEGER NOT NULL, -- em minutos
  points INTEGER NOT NULL DEFAULT 10,
  hints TEXT[], -- array de dicas
  test_cases JSONB, -- casos de teste
  solution_template TEXT, -- código inicial
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de progresso do usuário
CREATE TABLE public.user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  status solution_status NOT NULL DEFAULT 'nao_iniciado',
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  time_spent INTEGER DEFAULT 0, -- em minutos
  attempts INTEGER DEFAULT 0,
  UNIQUE(user_id, problem_id)
);

-- Tabela de soluções
CREATE TABLE public.solutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'javascript',
  passed_tests INTEGER DEFAULT 0,
  total_tests INTEGER DEFAULT 0,
  execution_time INTEGER, -- em ms
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de estatísticas do usuário (calculadas)
CREATE TABLE public.user_stats (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_solved INTEGER DEFAULT 0,
  total_attempts INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  avg_time INTEGER DEFAULT 0, -- em minutos
  points_earned INTEGER DEFAULT 0,
  level TEXT DEFAULT 'Iniciante',
  strong_categories TEXT[] DEFAULT '{}',
  weak_categories TEXT[] DEFAULT '{}',
  last_solved_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;

-- RLS Policies para problems (público para leitura)
CREATE POLICY "Problemas são visíveis para todos"
  ON public.problems FOR SELECT
  USING (true);

-- RLS Policies para user_progress
CREATE POLICY "Usuários veem apenas seu progresso"
  ON public.user_progress FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários criam seu próprio progresso"
  ON public.user_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários atualizam seu próprio progresso"
  ON public.user_progress FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies para solutions
CREATE POLICY "Usuários veem apenas suas soluções"
  ON public.solutions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários submetem suas próprias soluções"
  ON public.solutions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies para user_stats
CREATE POLICY "Usuários veem apenas suas estatísticas"
  ON public.user_stats FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários atualizam suas estatísticas"
  ON public.user_stats FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários modificam suas estatísticas"
  ON public.user_stats FOR UPDATE
  USING (auth.uid() = user_id);

-- Função para atualizar estatísticas ao resolver problema
CREATE OR REPLACE FUNCTION public.update_user_stats_on_solve()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Só atualiza se status mudou para 'resolvido'
  IF NEW.status = 'resolvido' AND (OLD.status IS NULL OR OLD.status != 'resolvido') THEN
    INSERT INTO public.user_stats (user_id, total_solved, last_solved_at, updated_at)
    VALUES (NEW.user_id, 1, NEW.completed_at, now())
    ON CONFLICT (user_id) 
    DO UPDATE SET
      total_solved = user_stats.total_solved + 1,
      last_solved_at = NEW.completed_at,
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger para atualizar stats automaticamente
CREATE TRIGGER update_stats_on_problem_solve
  AFTER INSERT OR UPDATE ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_stats_on_solve();

-- Inserir problemas de exemplo
INSERT INTO public.problems (title, description, difficulty, category, time_estimate, points, hints, solution_template) VALUES
('Busca Binária Recursiva', 'Implemente uma função de busca binária usando recursão. A função deve retornar o índice do elemento procurado ou -1 se não encontrado.', 'iniciante', 'algoritmos', 20, 10, ARRAY['Divida o array ao meio', 'Compare o elemento do meio com o alvo', 'Recursão nas metades'], 'function buscaBinaria(arr, alvo, inicio, fim) {\n  // Seu código aqui\n}'),
('Árvore Binária: Travessia em Ordem', 'Implemente a travessia em ordem (in-order) de uma árvore binária. Retorne os valores em um array.', 'intermediario', 'estruturas_dados', 30, 15, ARRAY['Visite a subárvore esquerda primeiro', 'Depois o nó atual', 'Por último a subárvore direita'], 'function travessiaEmOrdem(raiz) {\n  // Seu código aqui\n}'),
('Detecção de Ciclos em Grafos', 'Implemente um algoritmo para detectar ciclos em um grafo direcionado usando DFS.', 'avancado', 'grafos', 45, 25, ARRAY['Use DFS com controle de visitados', 'Marque nós em processamento', 'Ciclo existe se visitar nó em processamento'], 'function temCiclo(grafo) {\n  // Seu código aqui\n}');
