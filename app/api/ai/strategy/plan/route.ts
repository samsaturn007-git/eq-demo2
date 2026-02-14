import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJson, requireApiBusinessContext } from "@/lib/api-helpers";

const StrategyPlanSchema = z.object({
  prompt: z.string().min(4).max(500)
});

export async function POST(request: Request) {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const parsed = await parseJson(request, StrategyPlanSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const prompt = parsed.data.prompt.trim();
  const lowerPrompt = prompt.toLowerCase();

  // Fashion-specific pattern detection
  const mentionsRetention = /retention|repeat|lifecycle|loyalty/.test(lowerPrompt);
  const mentionsMargin = /margin|profit|cost|cac/.test(lowerPrompt);
  const mentionsScale = /scale|grow|increase|expand|revenue/.test(lowerPrompt);
  const mentionsBrand = /brand|awareness|visibility|reach/.test(lowerPrompt);
  const mentionsSustainable = /sustainable|eco|ethical|conscious/.test(lowerPrompt);
  const mentionsCollection = /collection|launch|product|season/.test(lowerPrompt);
  const mentionsInfluencer = /influencer|creator|ugc|content/.test(lowerPrompt);

  const confidence = (mentionsMargin || mentionsRetention || mentionsBrand) ? 0.82 : 0.74;

  let plan = [];

  // Fashion brand growth strategy
  if (mentionsScale && mentionsBrand) {
    plan = [
      {
        title: "Launch Multi-Platform Brand Awareness Campaign",
        rationale: `For a fashion brand aiming to scale, start with a 60-day brand awareness push across Instagram, TikTok, and YouTube. Focus on lifestyle storytelling over direct product promotion to build brand affinity.`,
        actionLabel: "Review Campaign Portfolio",
        actionType: "navigate_campaigns"
      },
      {
        title: "Partner With Fashion Micro-Influencers (10K-100K followers)",
        rationale: "Micro-influencers in fashion deliver 3-4x higher engagement rates than macro creators. Target creators whose aesthetic aligns with your brand values (minimalist, sustainable, luxury, etc.).",
        actionLabel: "Find Creator Matches",
        actionType: "navigate_creators"
      },
      {
        title: "Create Seasonal UGC Content Library",
        rationale: "Generate 100+ pieces of user-generated content for ads, product pages, and email campaigns. UGC converts 4.5x better than brand-shot content in fashion e-commerce.",
        actionLabel: "Launch UGC Campaign",
        actionType: "navigate_campaigns"
      },
      {
        title: "Set Up Performance Tracking & Attribution",
        rationale: "Implement unique discount codes, UTM parameters, and affiliate links for each creator to measure true ROI and optimize spend allocation.",
        actionLabel: "Configure Automations",
        actionType: "create_automation"
      }
    ];
  } else if (mentionsCollection || (mentionsScale && !mentionsBrand)) {
    plan = [
      {
        title: "Execute Pre-Launch Influencer Seeding Strategy",
        rationale: `Ship products to 20-30 carefully selected creators 3-4 weeks before launch. This builds anticipation and creates a content wave on launch day.`,
        actionLabel: "Review Creator Network",
        actionType: "navigate_creators"
      },
      {
        title: "Create Launch Day Content Calendar",
        rationale: "Coordinate Instagram Reels, TikTok videos, and YouTube reviews to go live simultaneously on launch day. Stagger stories throughout the day for sustained momentum.",
        actionLabel: "Plan Campaign Timeline",
        actionType: "navigate_campaigns"
      },
      {
        title: "Amplify Top-Performing Creator Content with Paid Ads",
        rationale: "Use creator whitelisting to run paid ads using their content. Fashion brands see 40% lower CPAs when using creator content vs. brand content.",
        actionLabel: "Review Ad Strategy",
        actionType: "navigate_campaigns"
      },
      {
        title: "Monitor Performance & Double Down on Winners",
        rationale: "Track which creators drive the most revenue in week 1. Extend partnerships with top performers and pause underperformers within 10 days.",
        actionLabel: "Analyze Campaign Metrics",
        actionType: "navigate_profit"
      }
    ];
  } else if (mentionsRetention) {
    plan = [
      {
        title: "Launch Customer Loyalty Content Series",
        rationale: "Partner with existing customers who are also content creators. Their authentic testimonials about product quality and longevity build trust with new customers.",
        actionLabel: "Identify Brand Advocates",
        actionType: "navigate_creators"
      },
      {
        title: "Create \"Style It 3 Ways\" Campaign",
        rationale: "Show versatility of your pieces through creator content. This increases perceived value and encourages larger cart sizes for capsule building.",
        actionLabel: "Launch Styling Campaign",
        actionType: "navigate_campaigns"
      },
      {
        title: "Set Up Post-Purchase Content Touchpoints",
        rationale: "Send care instructions, styling tips, and complementary product suggestions via creator-led content 7, 14, and 30 days post-purchase.",
        actionLabel: "Configure Retention Automation",
        actionType: "create_automation"
      },
      {
        title: "Build Referral Program with Creator Integration",
        rationale: "Enable customers to earn rewards by sharing creator content. This turns customers into micro-ambassadors for your brand.",
        actionLabel: "Review Settings",
        actionType: "navigate_settings"
      }
    ];
  } else if (mentionsSustainable) {
    plan = [
      {
        title: "Partner with Eco-Conscious Fashion Creators",
        rationale: "Identify creators who actively promote sustainable fashion, capsule wardrobes, and slow fashion. Their audiences have high purchase intent for ethical brands.",
        actionLabel: "Find Sustainable Creators",
        actionType: "navigate_creators"
      },
      {
        title: "Create Educational Content Series",
        rationale: "Develop creator-led content explaining your sustainability practices, ethical sourcing, and environmental impact. Transparency builds trust and justifies premium pricing.",
        actionLabel: "Plan Content Strategy",
        actionType: "navigate_campaigns"
      },
      {
        title: "Highlight Quality Over Quantity Messaging",
        rationale: "Use creator testimonials showcasing longevity of your pieces. Focus on \"cost per wear\" rather than price to position as investment pieces.",
        actionLabel: "Review Brand Messaging",
        actionType: "navigate_brand"
      },
      {
        title: "Track Impact Metrics Alongside Revenue",
        rationale: "Measure both financial ROI and mission alignment. Report on carbon savings, waste reduction, and ethical impact to attract values-driven customers.",
        actionLabel: "Configure Analytics",
        actionType: "navigate_profit"
      }
    ];
  } else {
    // Default fashion brand strategy
    plan = [
      {
        title: "Audit Current Creator Partnerships",
        rationale: "Review existing creator relationships for brand alignment, engagement quality, and conversion performance. Identify top performers to scale and underperformers to sunset.",
        actionLabel: "Review Creator Portfolio",
        actionType: "navigate_creators"
      },
      {
        title: "Optimize Campaign Budget Allocation",
        rationale: "Allocate 60% to proven performers, 30% to emerging creators with high engagement, and 10% to experimental partnerships for new audience discovery.",
        actionLabel: "Adjust Campaign Budgets",
        actionType: "navigate_campaigns"
      },
      {
        title: "Improve Content Brief Quality",
        rationale: "Provide creators with clear brand guidelines, mood boards, and creative freedom within boundaries. Better briefs yield higher quality content and fewer revisions.",
        actionLabel: "Update Brand Guidelines",
        actionType: "navigate_brand"
      },
      {
        title: "Set Weekly Performance Review Cadence",
        rationale: "Monitor ROAS, engagement rates, and conversion metrics weekly. Quick iteration is key in fashion due to trend velocity.",
        actionLabel: "Configure Monitoring",
        actionType: "create_automation"
      }
    ];
  }

  const output = { plan, confidence };

  // Lightweight AI audit logging; failures should not block API response.
  await auth.context.supabase.from("ai_audit_logs").insert({
    business_id: auth.context.businessId,
    user_id: auth.context.userId,
    agent_type: "strategy_plan_stub",
    prompt_version: "v1",
    input: parsed.data,
    output,
    confidence
  });

  return NextResponse.json(output);
}
