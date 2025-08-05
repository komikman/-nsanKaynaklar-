/*
  # Yedekleme Sistemi

  1. New Tables
    - `project_backups`
      - `id` (uuid, primary key)
      - `backup_name` (text)
      - `backup_data` (jsonb) - Tüm proje dosyaları
      - `backup_type` (text) - 'full', 'personnel', 'companies'
      - `description` (text)
      - `created_at` (timestamp)
      - `file_count` (integer)
      - `data_size` (bigint)

  2. Security
    - Enable RLS on `project_backups` table
    - Add policy for public access to backups
*/

CREATE TABLE IF NOT EXISTS project_backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_name text NOT NULL,
  backup_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  backup_type text NOT NULL DEFAULT 'full',
  description text,
  created_at timestamptz DEFAULT now(),
  file_count integer DEFAULT 0,
  data_size bigint DEFAULT 0
);

ALTER TABLE project_backups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to backups"
  ON project_backups
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_project_backups_created_at 
  ON project_backups(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_project_backups_type 
  ON project_backups(backup_type);