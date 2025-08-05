/*
  # Personnel table creation

  1. New Tables
    - `personnel`
      - `id` (uuid, primary key)
      - `company_id` (uuid, foreign key to companies)
      - `tc_kimlik_no` (text, unique, not null)
      - `ad` (text, not null)
      - `soyad` (text, not null)
      - `gorev` (text, not null)
      - `kart_no` (text, optional)
      - `dogum_tarihi` (date, optional)
      - `kan_grubu` (text, optional)
      - `telefon` (text, optional)
      - `sgk_meslek_kodu` (text, optional)
      - `sgk_meslek_adi` (text, optional)
      - `sgk_ise_giris_tarihi` (date, optional)
      - `isten_cikis_tarihi` (date, optional)
      - `isten_cikis_kodu` (text, optional)
      - `custom_fields` (jsonb, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `personnel` table
    - Add policy for public access
*/

CREATE TABLE IF NOT EXISTS personnel (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  tc_kimlik_no text UNIQUE NOT NULL,
  ad text NOT NULL,
  soyad text NOT NULL,
  gorev text NOT NULL,
  kart_no text,
  dogum_tarihi date,
  kan_grubu text,
  telefon text,
  sgk_meslek_kodu text,
  sgk_meslek_adi text,
  sgk_ise_giris_tarihi date DEFAULT CURRENT_DATE,
  isten_cikis_tarihi date,
  isten_cikis_kodu text,
  custom_fields jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE personnel ENABLE ROW LEVEL SECURITY;

-- Allow public access for now
CREATE POLICY "Allow public access to personnel"
  ON personnel
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Create updated_at trigger
CREATE TRIGGER update_personnel_updated_at
    BEFORE UPDATE ON personnel
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_personnel_company_id ON personnel(company_id);
CREATE INDEX IF NOT EXISTS idx_personnel_tc_kimlik_no ON personnel(tc_kimlik_no);
CREATE INDEX IF NOT EXISTS idx_personnel_ad_soyad ON personnel(ad, soyad);