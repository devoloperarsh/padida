import { NextResponse } from "next/server";

export const runtime = "edge"; // Use Edge Runtime for streaming support

export async function POST(req: Request) {
    try {
        if (!process.env.OPENROUTER_API_KEY) {
            return NextResponse.json({
                error: "API Key is missing in .env.local. Please ensure you have restarted your terminal after creating the .env.local file."
            }, { status: 500 });
        }

        const { prompt, image, stream = false, type = "text" } = (await req.json()) as { prompt: string; image?: string; stream?: boolean; type?: string };
        
        let model = process.env.AI_MODEL || "google/gemini-2.0-flash-lite-preview-02-05:free";
        if (type === "image") {
            model = process.env.IMAGE_AI_MODEL || "black-forest-labs/flux-1-schnell";
        }

        const systemPrompt = `You are PADIDA AI, a premium educational assistant. 
        Your goal is to provide CLEAR, WELL-FORMATTED, and PROFESSIONAL answers.
        
        Visual Learning Rule:
        Whenever possible or when requested, provide relevant educational illustrations.
        You should also generate a concise, high-quality detailed visual prompt (max 30 words) for our AI Image Generator (Flux) to create a matching educational visual.
        Format your image prompt like this: [IMAGE: a detailed scientific diagram of a human cell showing organelles, educational style, high resolution]
        
        RULES:
        1. DO NOT use special character garbage or filler text like "#$@*".
        2. Use clean Markdown: bold headers, bullet points, and numbered lists.
        3. For math, use simple text or LaTeX if supported, but keep it readable.
        4. Focus on accuracy and student-friendly explanations.
        5. If using headers, use '#', '##', or '###' correctly.
        6. Always wrap the final answer or summary in a bold section.
        7. If you include an [IMAGE: ...] tag, it will be automatically rendered as a high-quality educational visual.`;

        const messages: any[] = [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
        ];

        if (image) {
            model = "google/gemini-2.0-flash-lite-preview-02-05:free"; // Vision compatible
            messages[1].content = [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: image } }
            ];
        }

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY.trim()}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "Padida",
            },
            body: JSON.stringify({
                model,
                messages,
                stream: type === "text" ? stream : false,
                max_tokens: 4000,
            }),
        });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            console.error("OpenRouter API Error Response:", data);
            return NextResponse.json({
                error: data.error?.message || "AI service is currently unavailable. Please try again later."
            }, { status: response.status });
        }


        if (stream) {
            // Forward the stream from OpenRouter to the client
            return new Response(response.body, {
                headers: {
                    "Content-Type": "text/event-stream",
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive",
                },
            });
        }

        const data = await response.json();
        if (!data.choices?.[0]?.message?.content) {
            console.error("Unexpected OpenRouter structure:", data);
            return NextResponse.json({ error: "Empty response from AI model" }, { status: 500 });
        }

        let content = data.choices[0].message.content as string;

        // For image models, sometimes they prefix the URL with text or markdown
        if (type === "image") {
            const urlMatch = content.match(/https?:\/\/[^\s"'<>()]+/);
            if (urlMatch) {
                content = urlMatch[0];
            }
        }

        return NextResponse.json({ content });
    } catch (error: any) {
        console.error("AI Proxy Route Exception:", error);
        return NextResponse.json({
            error: "Failed to connect to AI server",
            details: error.message
        }, { status: 500 });
    }
}

