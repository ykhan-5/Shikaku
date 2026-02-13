// deno-lint-ignore-file
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { verifyStartToken } from '../_shared/token.ts';

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { start_token, placed_rect_ids } = body;

    if (!start_token) {
      return new Response(
        JSON.stringify({ error: 'Missing start token' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const secret = Deno.env.get('START_TOKEN_SECRET')!;
    const tokenData = await verifyStartToken(start_token, secret);

    if (!tokenData) {
      return new Response(
        JSON.stringify({ error: 'Invalid start token' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: puzzle, error } = await supabase
      .from('puzzles')
      .select('solution_data')
      .eq('date', tokenData.date)
      .single();

    if (error || !puzzle) {
      return new Response(
        JSON.stringify({ error: 'Puzzle not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const solutionRects = puzzle.solution_data.rectangles || [];
    const placedIds = new Set(placed_rect_ids || []);

    // Find a solution rectangle that hasn't been placed yet
    // (by comparing positions, not IDs)
    const unplaced = solutionRects.filter(
      (_r: unknown, idx: number) => !placedIds.has(idx),
    );

    if (unplaced.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No more hints available' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    // Return a random unplaced rectangle
    const hint =
      unplaced[Math.floor(Math.random() * unplaced.length)];

    return new Response(JSON.stringify({ rectangle: hint }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
