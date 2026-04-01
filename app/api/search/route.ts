import { NextRequest, NextResponse } from "next/server";

interface SearchQuery {
  query: string;
}

// Mock search results data - you can integrate with Groq API or database
const searchDatabase: Record<string, Array<{ title: string; description: string; icon: string }>> = {
  "newton": [
    {
      title: "Newton's Third Law of Motion",
      description: "For every action, there is an equal and opposite reaction. When object A exerts a force on object B, object B exerts an equal force back on object A.",
      icon: "⚙️",
    },
    {
      title: "Applications of Newton's Third Law",
      description: "Understanding action-reaction pairs in everyday situations like walking, swimming, and rocket propulsion.",
      icon: "🚀",
    },
  ],
  "photosynthesis": [
    {
      title: "What is Photosynthesis?",
      description: "The process by which plants convert light energy into chemical energy stored in glucose. It occurs in chloroplasts using water and carbon dioxide.",
      icon: "🌱",
    },
    {
      title: "Photosynthesis Equation",
      description: "6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. Light-dependent and light-independent reactions work together.",
      icon: "⚗️",
    },
  ],
  "chemistry": [
    {
      title: "Periodic Table Elements",
      description: "A systematic arrangement of all known chemical elements organized by atomic number and electron configuration.",
      icon: "⚛️",
    },
    {
      title: "Chemical Bonds",
      description: "Understanding ionic, covalent, and metallic bonds that hold atoms together in molecules and compounds.",
      icon: "🔗",
    },
    {
      title: "Reactions and Equations",
      description: "Balancing chemical equations and understanding different types of chemical reactions.",
      icon: "💥",
    },
  ],
  "quadratic": [
    {
      title: "Quadratic Formula",
      description: "x = (-b ± √(b² - 4ac)) / 2a. Used to find solutions of quadratic equations in the form ax² + bx + c = 0.",
      icon: "📐",
    },
    {
      title: "Solving Quadratic Equations",
      description: "Methods include factoring, completing the square, and using the quadratic formula.",
      icon: "✏️",
    },
  ],
  "physics": [
    {
      title: "Laws of Motion",
      description: "Newton's three laws explaining how objects move and the forces acting upon them.",
      icon: "🎯",
    },
    {
      title: "Energy and Work",
      description: "Kinetic and potential energy, conservation of energy, and the relationship between work and force.",
      icon: "⚡",
    },
  ],
  "mathematics": [
    {
      title: "Algebra",
      description: "Basic algebraic concepts including equations, variables, and polynomial operations.",
      icon: "🔢",
    },
    {
      title: "Geometry",
      description: "Study of shapes, angles, areas, and volumes in two and three dimensions.",
      icon: "📏",
    },
  ],
  "biology": [
    {
      title: "Cell Structure",
      description: "Understanding prokaryotic and eukaryotic cells, their organelles, and functions.",
      icon: "🧬",
    },
    {
      title: "Evolution",
      description: "Natural selection, adaptation, and the diversity of life forms on Earth.",
      icon: "🦕",
    },
  ],
};

export async function POST(request: NextRequest) {
  try {
    const body: SearchQuery = await request.json();
    const query = body.query?.toLowerCase().trim() || "";

    if (!query) {
      return NextResponse.json({ results: [] });
    }

    // Search through the database
    const results: Array<{ title: string; description: string; icon: string }> = [];

    for (const [key, items] of Object.entries(searchDatabase)) {
      if (key.includes(query) || query.includes(key)) {
        results.push(...items);
      }
    }

    // Also search within titles and descriptions
    if (results.length === 0) {
      for (const items of Object.values(searchDatabase)) {
        for (const item of items) {
          if (
            item.title.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query)
          ) {
            results.push(item);
          }
        }
      }
    }

    // Limit results
    const limitedResults = results.slice(0, 6);

    return NextResponse.json({ results: limitedResults });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}
