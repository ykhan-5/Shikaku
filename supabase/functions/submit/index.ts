// deno-lint-ignore-file
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { verifyStartToken } from '../_shared/token.ts';
import { validateSolution } from '../_shared/validation.ts';

const MIN_TIMES: Record<string, number> = {
  easy: 5000,
  medium: 8000,
  hard: 12000,
  expert: 15000,
};

const POINTS_BY_RANK: Record<number, number> = {
  1: 15,
  2: 12,
  3: 10,
  4: 8,
  5: 6,
  6: 5,
  7: 4,
  8: 3,
  9: 2,
  10: 1,
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      date,
      device_hash,
      display_name,
      time_ms,
      hints_used,
      solution_data,
      start_token,
    } = body;

    // Validate required fields
    if (
      !date ||
      !device_hash ||
      !time_ms ||
      !solution_data ||
      !start_token
    ) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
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

    // Check wall-time plausibility
    const wallElapsed = Date.now() - tokenData.issuedAt;
    if (time_ms > wallElapsed + 2000) {
      return new Response(
        JSON.stringify({ error: 'Suspicious timing' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    // Fetch puzzle to validate solution
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: puzzle, error: puzzleError } = await supabase
      .from('puzzles')
      .select('*')
      .eq('date', date)
      .single();

    if (puzzleError || !puzzle) {
      return new Response(
        JSON.stringify({ error: 'Puzzle not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    // Check minimum time
    const minTime = MIN_TIMES[puzzle.difficulty] || 5000;
    if (time_ms < minTime) {
      return new Response(
        JSON.stringify({ error: 'Time too fast' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    // Validate solution server-side
    const gridSize = {
      rows: parseInt(puzzle.grid_size.split('x')[0]),
      cols: parseInt(puzzle.grid_size.split('x')[1]),
    };
    const validation = validateSolution(
      puzzle.grid_data.clues,
      gridSize,
      solution_data,
    );

    if (!validation.valid) {
      return new Response(
        JSON.stringify({
          error: 'Invalid solution',
          details: validation.errors,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    // Upsert score
    const { error: insertError } = await supabase
      .from('daily_scores')
      .upsert(
        {
          date,
          device_hash,
          display_name: display_name || 'Anonymous',
          time_ms,
          hints_used: hints_used || 0,
          solution_data,
          start_token,
        },
        { onConflict: 'date,device_hash' },
      );

    if (insertError) {
      return new Response(
        JSON.stringify({ error: 'Failed to save score' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    // Calculate rank
    const { data: scores } = await supabase
      .from('daily_scores')
      .select('device_hash, time_ms')
      .eq('date', date)
      .order('time_ms', { ascending: true });

    const rank =
      (scores?.findIndex((s: { device_hash: string }) => s.device_hash === device_hash) ?? -1) + 1;

    // Award points if top 10
    if (rank > 0 && rank <= 10) {
      const pointsAwarded = POINTS_BY_RANK[rank] || 0;
      if (pointsAwarded > 0) {
        await supabase.rpc('add_points', {
          p_device_hash: device_hash,
          p_display_name: display_name || 'Anonymous',
          p_points: pointsAwarded,
        });
      }
    }

    // +1 point for completing daily
    await supabase.rpc('add_points', {
      p_device_hash: device_hash,
      p_display_name: display_name || 'Anonymous',
      p_points: 1,
    });

    return new Response(
      JSON.stringify({
        rank,
        totalScores: scores?.length || 0,
        pointsAwarded: rank <= 10 ? (POINTS_BY_RANK[rank] || 0) + 1 : 1,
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
