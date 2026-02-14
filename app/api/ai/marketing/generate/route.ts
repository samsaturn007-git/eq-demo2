import { NextResponse } from "next/server";
import { MARKETING_MATERIAL_TEMPLATES } from "@/lib/fashion-demo-data";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, platform, tone, context } = body;

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    let generated;

    if (type === "social-post") {
      generated = generateSocialPost(platform, tone, context);
    } else if (type === "email") {
      generated = generateEmail(tone, context);
    } else if (type === "ad-copy") {
      generated = generateAdCopy(platform, context);
    } else if (type === "campaign-brief") {
      generated = generateCampaignBrief(context);
    } else {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    return NextResponse.json({
      generated,
      confidence: 0.87 + Math.random() * 0.1,
      suggestions: generateSuggestions(type)
    });
  } catch (error) {
    console.error("AI marketing generation error:", error);
    return NextResponse.json({ error: "Failed to generate content" }, { status: 500 });
  }
}

function generateSocialPost(platform: string, tone: string, context: string) {
  const brandVoice = "elegant, sophisticated, sustainable-focused";

  const instagramPosts = [
    {
      caption: `Timeless elegance meets modern sustainability ✨\n\nIntroducing our Spring 2026 collection - where every piece tells a story of conscious craftsmanship. Each design is created to transcend trends and become a cherished part of your wardrobe for years to come.\n\n${context || 'Discover the collection'} - Link in bio.\n\n#LUXEATELIER #SustainableLuxury #TimelessFashion #SlowFashion #ConsciousStyle`,
      hashtags: ["#LUXEATELIER", "#SustainableLuxury", "#TimelessFashion", "#SlowFashion", "#ConsciousStyle"],
      callToAction: "Shop Now - Link in Bio",
      bestTime: "Tuesday or Thursday, 11 AM - 1 PM EST"
    },
    {
      caption: `Less trends. More timeless pieces. 🤍\n\nOur philosophy? Invest in quality over quantity. Each LUXE ATELIER piece is designed to be styled a hundred different ways, across countless seasons.\n\nSwipe to see how @${platform === 'instagram' ? 'elevatestyle.maya' : 'chicstreet.sophie'} styles our signature pieces.\n\n#QualityOverQuantity #CapsuleWardrobe #MinimalistFashion #InvestmentPieces`,
      hashtags: ["#QualityOverQuantity", "#CapsuleWardrobe", "#MinimalistFashion", "#InvestmentPieces"],
      callToAction: "Discover your timeless staples",
      bestTime: "Wednesday, 7-9 PM EST"
    },
    {
      caption: `Behind every LUXE ATELIER piece is a commitment to our planet 🌿\n\n✓ Ethically sourced materials\n✓ Carbon-neutral shipping\n✓ Fair labor practices\n✓ Designed for longevity\n\nBecause true luxury shouldn't cost the earth.\n\n${context || 'Learn our story'} →\n\n#SustainableFashion #EthicalFashion #EcoLuxury #ConsciousFashion`,
      hashtags: ["#SustainableFashion", "#EthicalFashion", "#EcoLuxury", "#ConsciousFashion"],
      callToAction: "Read Our Sustainability Report",
      bestTime: "Monday or Friday, 10 AM - 12 PM EST"
    }
  ];

  const tiktokPosts = [
    {
      caption: `POV: You built a capsule wardrobe that actually works\n\n*Shows 10+ outfits made from 5 LUXE ATELIER pieces*\n\nNo more "I have nothing to wear" mornings.\n\n#CapsuleWardrobe #SustainableFashion #MinimalistStyle #FashionTok #OOTD`,
      hooks: ["POV:", "This is your sign to...", "Nobody talks about..."],
      trends: "#POVFashion #CapsuleWardrobeTok",
      music: "Elegant instrumental trending audio"
    },
    {
      caption: `Fast fashion vs. Investment pieces 💰\n\nI spent $500 on:\n❌ 20 trendy pieces (worn 2x each)\n✅ 3 LUXE ATELIER staples (styled 100+ ways)\n\nGuess which wardrobe lasted 3 years?\n\n#SustainableFashion #InvestmentPieces #FashionHaul #SlowFashion`,
      hooks: ["Watch this before you shop", "I wish I knew this sooner"],
      trends: "#FashionHacksTikTok #SustainableStyle",
      music: "Trending comparison audio"
    }
  ];

  return platform === "instagram" ? instagramPosts[Math.floor(Math.random() * instagramPosts.length)] : tiktokPosts[Math.floor(Math.random() * tiktokPosts.length)];
}

function generateEmail(tone: string, context: string) {
  const subjects = [
    "Your Spring wardrobe refresh starts here ✨",
    "Meet the pieces you'll wear for years to come",
    "Exclusive preview: Spring 2026 Collection",
    "The investment pieces worth every penny",
    "Sustainable luxury is here"
  ];

  const previews = [
    "Timeless elegance meets modern sustainability",
    "Quality pieces that transcend trends",
    "Your new wardrobe essentials have arrived",
    "Elevate your style with conscious choices"
  ];

  const bodies = [
    {
      opening: "Dear [First Name],\n\nSpring is a season of renewal, and there's no better time to refresh your wardrobe with pieces that truly matter.",
      body: `Our Spring 2026 collection is designed with one principle in mind: timeless elegance that lasts. Each piece is:\n\n• Crafted from sustainably sourced materials\n• Designed to be styled countless ways\n• Made to last far beyond a single season\n• Versatile enough for any occasion\n\n${context || 'Explore the collection and find your new favorites.'}`,
      cta: "Shop Spring Collection",
      closing: "With love and gratitude,\nThe LUXE ATELIER Team"
    },
    {
      opening: "Hello [First Name],\n\nWe believe in fashion that tells a story - your story.",
      body: `That's why every LUXE ATELIER piece is created with intention:\n\n✓ Quality craftsmanship over mass production\n✓ Timeless design over fleeting trends\n✓ Sustainable practices over fast fashion\n✓ Your unique style over cookie-cutter looks\n\n${context || 'Discover pieces that reflect who you are.'}`,
      cta: "Find Your Signature Style",
      closing: "Warmly,\nLUXE ATELIER"
    }
  ];

  const selected = bodies[Math.floor(Math.random() * bodies.length)];

  return {
    subject: subjects[Math.floor(Math.random() * subjects.length)],
    previewText: previews[Math.floor(Math.random() * previews.length)],
    ...selected,
    tone: tone || "Elegant & Personal",
    recommendedSend: "Tuesday or Wednesday, 10 AM local time"
  };
}

function generateAdCopy(platform: string, context: string) {
  const metaAds = [
    {
      headline: "Invest in pieces that last beyond seasons",
      primary: "LUXE ATELIER | Sustainable luxury fashion for the modern woman",
      description: "Shop our curated collection of timeless essentials. Ethically made, designed to last.",
      cta: "Shop Now",
      targeting: "Women 25-45, interested in sustainable fashion, luxury brands, minimalism"
    },
    {
      headline: "Your capsule wardrobe starts here",
      primary: "Timeless pieces. Endless styling. Conscious choices.",
      description: "Discover fashion that transcends trends. LUXE ATELIER Spring Collection.",
      cta: "Explore Collection",
      targeting: "Women 28-42, fashion-forward, eco-conscious, premium lifestyle"
    },
    {
      headline: "Sustainable luxury you'll love for years",
      primary: "Quality over quantity. Style over trends. LUXE ATELIER.",
      description: "Ethically crafted, beautifully designed, made to last. Shop the collection.",
      cta: "Shop Spring 2026",
      targeting: "Women 25-50, luxury fashion, sustainable living, quality-focused"
    }
  ];

  const googleAds = [
    {
      headline1: "Sustainable Luxury Fashion",
      headline2: "LUXE ATELIER Spring 2026",
      headline3: "Timeless Wardrobe Essentials",
      description1: "Ethically made pieces designed to last. Shop conscious luxury fashion.",
      description2: "Premium quality. Sustainable practices. Timeless style. Free shipping.",
      path1: "spring-collection",
      path2: "sustainable-luxury"
    }
  ];

  return platform === "meta" || platform === "instagram" || platform === "facebook"
    ? metaAds[Math.floor(Math.random() * metaAds.length)]
    : googleAds[0];
}

function generateCampaignBrief(context: string) {
  return {
    title: "Spring 2026 Collection Launch - Influencer Brief",
    objective: "Drive awareness and conversions for our Spring collection through authentic creator storytelling",
    brandVoice: "Elegant, Sophisticated, Sustainable-focused, Empowering",
    keyMessages: [
      "Quality over quantity - investment pieces that last",
      "Sustainable luxury is the future of fashion",
      "Timeless style transcends trends",
      "Versatility is the ultimate luxury"
    ],
    contentGuidelines: {
      dos: [
        "Showcase versatility - style pieces multiple ways",
        "Emphasize quality and craftsmanship",
        "Highlight sustainable practices",
        "Use natural lighting and minimalist aesthetics",
        "Share authentic personal style stories"
      ],
      donts: [
        "Don't focus on price/discounts",
        "Avoid overly trendy or fast-fashion language",
        "Don't use excessive filters that change product colors",
        "Avoid cluttered or busy backgrounds"
      ]
    },
    deliverables: [
      "1 Instagram Reel (30-60 seconds)",
      "3 Instagram Stories with swipe-up link",
      "1 static feed post with carousel"
    ],
    timeline: "Content due within 2 weeks of product receipt",
    compensation: "Gifted product + performance-based commission (15-20%)",
    hashtags: ["#LUXEATELIER", "#SustainableLuxury", "#TimelessStyle", "#AD"],
    uniqueDiscountCode: "[Creator Name]15",
    trackingLink: "luxeatelier.com/[creator-handle]"
  };
}

function generateSuggestions(type: string) {
  const suggestions = {
    "social-post": [
      "Test different posting times to find optimal engagement",
      "Include user-generated content for authenticity",
      "Use Instagram's collab feature with creators",
      "Pin your best-performing posts",
      "Save as draft and review before posting"
    ],
    "email": [
      "A/B test subject lines",
      "Personalize with customer name and past purchases",
      "Segment audience by engagement level",
      "Include social proof (reviews, testimonials)",
      "Mobile-optimize all designs"
    ],
    "ad-copy": [
      "Run A/B tests on headlines and images",
      "Start with small budget for testing",
      "Use dynamic creative optimization",
      "Retarget website visitors",
      "Create lookalike audiences from converters"
    ],
    "campaign-brief": [
      "Share mood boards for visual alignment",
      "Provide product samples in advance",
      "Set clear content approval process",
      "Build long-term relationships with top performers",
      "Track performance with unique links"
    ]
  };

  return suggestions[type] || [];
}
