/*
  # Remove TC Kimlik No unique constraint

  1. Changes
    - Remove unique constraint on tc_kimlik_no column
    - Allow same person to work in multiple companies
    - Allow same person to have multiple employment records

  2. Security
    - Keep RLS policies unchanged
    - Maintain data integrity for other fields

  3. Notes
    - Same TC Kimlik No can now exist multiple times
    - Useful for people who worked in different companies
    - Useful for re-employment scenarios
*/

-- Remove the unique constraint on tc_kimlik_no
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'personnel_tc_kimlik_no_key' 
    AND table_name = 'personnel'
  ) THEN
    ALTER TABLE personnel DROP CONSTRAINT personnel_tc_kimlik_no_key;
  END IF;
END $$;

-- Remove the unique index on tc_kimlik_no
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE indexname = 'personnel_tc_kimlik_no_key'
  ) THEN
    DROP INDEX personnel_tc_kimlik_no_key;
  END IF;
END $$;

-- Keep the regular index for performance (non-unique)
CREATE INDEX IF NOT EXISTS idx_personnel_tc_kimlik_no_non_unique 
ON personnel (tc_kimlik_no);