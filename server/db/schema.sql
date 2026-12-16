CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS documents (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title           TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  checksum        TEXT NOT NULL,
  embedding_model TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- O mesmo arquivo não entra duas vezes para o mesmo modelo.
  UNIQUE (checksum, embedding_model)
);

-- "vector" sem tamanho fixo: cada modelo gera vetores de um tamanho,
-- e a busca só compara trechos do mesmo embedding_model.
CREATE TABLE IF NOT EXISTS chunks (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  document_id BIGINT NOT NULL REFERENCES documents (id) ON DELETE CASCADE,
  position    INTEGER NOT NULL CHECK (position >= 0),
  heading     TEXT,
  content     TEXT NOT NULL CHECK (length(content) > 0),
  page        INTEGER CHECK (page > 0),
  source_url  TEXT,
  embedding   vector NOT NULL,
  UNIQUE (document_id, position)
);

CREATE TABLE IF NOT EXISTS tickets (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- Gerado na tela: clicar duas vezes não cria dois chamados.
  request_id UUID NOT NULL UNIQUE,
  question   TEXT NOT NULL CHECK (length(question) BETWEEN 3 AND 1000),
  summary    TEXT NOT NULL CHECK (length(summary) BETWEEN 3 AND 500),
  category   TEXT NOT NULL CHECK (category IN ('rede', 'impressora', 'computador', 'email', 'acesso', 'seguranca', 'outro')),
  priority   TEXT NOT NULL CHECK (priority IN ('baixa', 'media', 'alta')),
  contact    TEXT NOT NULL CHECK (length(contact) BETWEEN 3 AND 200),
  status     TEXT NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto', 'em_andamento', 'resolvido')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Uma avaliação por resposta. Votar de novo troca o voto, não soma outro.
CREATE TABLE IF NOT EXISTS feedback (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  answer_id    UUID NOT NULL UNIQUE,
  question     TEXT NOT NULL CHECK (length(question) BETWEEN 3 AND 1000),
  source_title TEXT CHECK (length(source_title) <= 500),
  helpful      BOOLEAN NOT NULL,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
