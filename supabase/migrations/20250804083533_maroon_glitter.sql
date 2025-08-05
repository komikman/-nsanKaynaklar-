/*
  # Tam Proje Yedeği Sistemi

  1. Yeni Tablolar
    - `project_files` - Proje dosyalarını saklar
    - `backup_snapshots` - Tam proje yedeklerini saklar
    
  2. Güvenlik
    - Enable RLS on all tables
    - Add policies for public access
    
  3. Özellikler
    - Dosya içeriği saklama
    - Versiyon kontrolü
    - Seçici geri yükleme
*/

-- Project files table for storing source code
CREATE TABLE IF NOT EXISTS project_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_path text NOT NULL,
  file_content text NOT NULL,
  file_type text DEFAULT 'text',
  file_size bigint DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Backup snapshots table for full project backups
CREATE TABLE IF NOT EXISTS backup_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_name text NOT NULL,
  snapshot_type text DEFAULT 'full',
  description text,
  files_data jsonb DEFAULT '[]'::jsonb,
  project_data jsonb DEFAULT '{}'::jsonb,
  file_count integer DEFAULT 0,
  total_size bigint DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE project_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE backup_snapshots ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Allow public access to project files"
  ON project_files
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public access to backup snapshots"
  ON backup_snapshots
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_project_files_path ON project_files USING btree (file_path);
CREATE INDEX IF NOT EXISTS idx_project_files_type ON project_files USING btree (file_type);
CREATE INDEX IF NOT EXISTS idx_backup_snapshots_created_at ON backup_snapshots USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_backup_snapshots_type ON backup_snapshots USING btree (snapshot_type);

-- Create trigger function for updating updated_at
CREATE OR REPLACE FUNCTION update_project_files_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER update_project_files_updated_at
  BEFORE UPDATE ON project_files
  FOR EACH ROW
  EXECUTE FUNCTION update_project_files_updated_at();