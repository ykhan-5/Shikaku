// deno-lint-ignore-file
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { generateStartToken } from '../_shared/token.ts';

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const today = new Date().toISOString().split('T')[0];

    const { data: puzzle, error } = await supabase
      .from('puzzles')
      .select('id, date, difficulty, grid_size, grid_data')
      .eq('date', today)
      .single();

    if (error || !puzzle) {
      return new Response(
        JSON.stringify({ error: 'No puzzle found for today' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const secret = Deno.env.get('START_TOKEN_SECRET')!;
    const startToken = await generateStartToken(puzzle.id, today, secret);

    return new Response(
      JSON.stringify({
        puzzle: {
          id: puzzle.id,
          date: puzzle.date,
          difficulty: puzzle.difficulty,
          gridSize: {
            rows: parseInt(puzzle.grid_size.split('x')[0]),
            cols: parseInt(puzzle.grid_size.split('x')[1]),
          },
          clues: puzzle.grid_data.clues,
        },
        startToken,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
