CREATE TABLE models_with_nullable_prices (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  provider_id TEXT NOT NULL REFERENCES providers(id),
  model_type TEXT NOT NULL CHECK (model_type IN ('closed', 'open')),
  input_price REAL,
  output_price REAL,
  intelligence REAL,
  hle REAL,
  gdpval REAL,
  automation REAL,
  scicode REAL,
  terminal_model REAL,
  deepswe REAL,
  terminal_harness REAL,
  swe_atlas REAL,
  tokens_per_task REAL,
  cost_per_task REAL,
  harness TEXT,
  tag TEXT,
  note TEXT,
  display_order INTEGER NOT NULL,
  data_date TEXT NOT NULL,
  briefcase REAL,
  gdp_pdf REAL,
  frontier_code REAL,
  omniscience REAL,
  hle_diamond REAL,
  critpt_hard REAL,
  terminal_science REAL,
  frontier_agent REAL,
  swe_atlas_aa REAL,
  agent_index REAL,
  time_per_task REAL
);

INSERT INTO models_with_nullable_prices
SELECT id, name, provider_id, model_type, input_price, output_price,
       intelligence, hle, gdpval, automation, scicode, terminal_model, deepswe,
       terminal_harness, swe_atlas, tokens_per_task, cost_per_task, harness, tag,
       note, display_order, data_date, briefcase, gdp_pdf, frontier_code,
       omniscience, hle_diamond, critpt_hard, terminal_science, frontier_agent,
       swe_atlas_aa, agent_index, time_per_task
FROM models;
DROP TABLE models;
ALTER TABLE models_with_nullable_prices RENAME TO models;
