// @ts-nocheck
// Deno environment - ignore TypeScript errors in VS Code

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: req.headers.get("Authorization")! },
        },
      }
    );

    // Get user
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const requestData = await req.json();
    const {
      county,
      crop,
      season,
      area,
      soilType,
      ph,
      nitrogen,
      phosphorus,
      potassium,
      organicMatter,
    } = requestData;

    console.log("Prediction request from user:", user.id, { county, crop, season });

    // Validate required fields
    if (!county || !crop || !season || !area) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Call Lovable AI for ML prediction
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // ADD THE MISSING AI PROMPT AND API CALL CODE
    const aiPrompt = `You are an agricultural AI expert specializing in crop yield prediction for Kenya.

Based on the following data, predict the crop yield in tons per hectare and provide farming recommendations:

Location: ${county} County, Kenya
Crop: ${crop}
Season: ${season}
Planting Area: ${area} hectares
Soil Type: ${soilType}
Soil pH: ${ph}
Nitrogen (N): ${nitrogen} kg/ha
Phosphorus (P): ${phosphorus} kg/ha
Potassium (K): ${potassium} kg/ha
Organic Matter: ${organicMatter}%

Consider:
1. Historical yield data for ${crop} in ${county}
2. Seasonal rainfall patterns for ${season}
3. Soil fertility based on NPK levels and pH
4. Optimal conditions for ${crop} cultivation
5. Regional agricultural practices in Kenya

Provide your response in the following JSON format ONLY (no markdown, no code blocks, just the raw JSON):
{
  "predictedYield": <number>,
  "confidence": <number between 70-95>,
  "recommendation": {
    "fertilizer": "<specific fertilizer recommendation based on NPK analysis>",
    "plantingDate": "<optimal planting date for ${season}>",
    "irrigation": "<irrigation recommendation based on season and soil type>"
  },
  "factors": {
    "soilHealth": "<assessment of soil conditions>",
    "seasonalFit": "<how well the season matches crop requirements>",
    "yieldPotential": "<factors affecting yield>"
  }
}`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content:
              "You are an expert agricultural AI. Respond ONLY with valid JSON, no markdown formatting, no code blocks, just the raw JSON object.",
          },
          {
            role: "user",
            content: aiPrompt,
          },
        ],
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        throw new Error("Rate limit exceeded. Please try again later.");
      }
      if (aiResponse.status === 402) {
        throw new Error("AI credits exhausted. Please add funds to continue.");
      }
      const errorText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errorText);
      throw new Error("Failed to generate prediction");
    }

    const aiData = await aiResponse.json();
    const aiResult = aiData.choices[0].message.content;

    console.log("AI raw response:", aiResult);

    // Parse AI response (remove any markdown code blocks if present)
    let predictionData;
    try {
      // Try to extract JSON from markdown code blocks
      let jsonStr = aiResult.trim();
      if (jsonStr.startsWith("```json")) {
        jsonStr = jsonStr.replace(/```json\n/, "").replace(/\n```$/, "");
      } else if (jsonStr.startsWith("```")) {
        jsonStr = jsonStr.replace(/```\n/, "").replace(/\n```$/, "");
      }
      predictionData = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error("Failed to parse AI response:", aiResult);
      // Fallback to a basic prediction
      predictionData = {
        predictedYield: 3.5,
        confidence: 75,
        recommendation: {
          fertilizer: "Apply balanced NPK fertilizer based on soil test results",
          plantingDate: "Follow seasonal calendar for optimal results",
          irrigation: "Monitor soil moisture and irrigate as needed",
        },
      };
    }

    // Get user's first farm (if exists)
    const { data: farmData, error: farmError } = await supabaseClient
      .from("farms")
      .select("id")
      .eq("user_id", user.id)
      .limit(1);

    const farm_id = farmData && farmData.length > 0 ? farmData[0].id : null;

    // Store prediction in database
    const { data: prediction, error: insertError } = await supabaseClient
      .from("predictions")
      .insert({
        user_id: user.id,
        farm_id: farm_id,
        crop_type: crop,
        season: season,
        planting_area_hectares: parseFloat(area),
        predicted_yield: predictionData.predictedYield,
        confidence_score: predictionData.confidence,
        soil_data: {
          soil_type: soilType,
          ph: parseFloat(ph),
          nitrogen: parseFloat(nitrogen),
          phosphorus: parseFloat(phosphorus),
          potassium: parseFloat(potassium),
          organic_matter: parseFloat(organicMatter),
        },
      })
      .select()
      .single();

    if (insertError) {
      console.error("Database insert error:", insertError);
      // Don't throw - still return the prediction to user
    }

    // Return prediction
    return new Response(JSON.stringify(predictionData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("Error in predict-yield function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "An error occurred",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});