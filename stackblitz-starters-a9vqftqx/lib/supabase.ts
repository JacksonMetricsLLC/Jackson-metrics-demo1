import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bluidbafcebyuzwzgzbc.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsdWlkYmFmY2VieXV6d3pnemJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMDY5MDYsImV4cCI6MjExMTU4MjkwNn0.4qSbkIzqIZX2FftDuVrYJYHFF38SapPFbS-wiJIlDkc';

export const supabase = createClient(supabaseUrl, supabaseKey);
