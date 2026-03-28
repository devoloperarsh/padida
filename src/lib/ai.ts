export async function callAI(prompt: string, image?: string, type: "text" | "image" = "text") {
    const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt, image, stream: false, type }),
    });

    const data = await response.json();
    if (!response.ok) {
        const errorMsg = data.details ? `${data.error}: ${data.details}` : (data.error || "AI request failed");
        throw new Error(errorMsg);
    }

    return data.content;
}

export async function streamAI(
    prompt: string,
    onChunk: (chunk: string) => void,
    image?: string,
    type: "text" | "image" = "text"
) {
    const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt, image, stream: true, type }),
    });

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const errorMsg = data.details ? `${data.error}: ${data.details}` : (data.error || "AI streaming failed");
        throw new Error(errorMsg);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) throw new Error("No reader available");

    let fullContent = "";

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
            if (line.startsWith("data: ")) {
                const dataStr = line.slice(6).trim();
                if (dataStr === "[DONE]") break;

                try {
                    const data = JSON.parse(dataStr);
                    const content = data.choices[0]?.delta?.content || "";
                    if (content) {
                        fullContent += content;
                        onChunk(fullContent);
                    }
                } catch (e) {
                    console.error("Error parsing AI stream chunk:", e, dataStr);
                }
            }
        }
    }

    return fullContent;
}

