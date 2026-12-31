CREATE TABLE IF NOT EXISTS scenarios (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  users INTEGER NOT NULL,
  traffic_template TEXT NOT NULL,
  traffic JSONB NOT NULL,
  storage_gb NUMERIC(12, 2) NOT NULL,
  data_out_gb NUMERIC(12, 2) NOT NULL,
  os_control BOOLEAN NOT NULL,
  campus_data BOOLEAN NOT NULL,
  recommended_service_model TEXT NOT NULL,
  recommended_deployment_model TEXT NOT NULL,
  cost_breakdown JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
