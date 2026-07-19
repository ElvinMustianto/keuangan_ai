interface ParsedTransaction {
  amount: number;
  description: string;
  category: string;
  type: "pengeluaran" | "pemasukan";
}

export async function parseTransactionWithAI(
  text: string,
  categories: string
): Promise<ParsedTransaction | null> {
  const apiKey = process.env.FREE_GEMINI_API_KEY || process.env.PAID_GEMINI_API_KEY;
  const model = process.env.FREE_GEMINI_API_MODEL || "gemini-2.0-flash-lite";

  if (!apiKey) {
    console.error("Gemini API key not configured");
    return null;
  }

  const prompt = `Extract transaction from this text: "${text}"
If the text does not contain a valid transaction, return null.
A valid transaction must include an amount and description.
Available categories: ${categories}
Return JSON only: {"amount":integer,"description":string,"category":string,"type":"pengeluaran"|"pemasukan"}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) return null;

    const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();

    if (cleaned.toLowerCase() === "null") return null;

    const parsed = JSON.parse(cleaned);

    if (!parsed.amount || !parsed.description) return null;

    return {
      amount: Number(parsed.amount),
      description: String(parsed.description),
      category: String(parsed.category),
      type: parsed.type === "pemasukan" ? "pemasukan" : "pengeluaran",
    };
  } catch (error) {
    console.error("Gemini parse error:", error);
    return null;
  }
}
