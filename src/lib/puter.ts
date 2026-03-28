// Puter.js Type Definition
declare global {
  interface Window {
    puter: any;
  }
}

/**
 * Waits for Puter.js to be loaded on the window object
 */
async function waitForPuter(timeout = 5000): Promise<boolean> {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        if (window.puter) return true;
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    return false;
}

/**
 * Generates an educational image using Puter.js (free/unlimited)
 * @param prompt the visual prompt for the AI
 * @param options model and quality settings
 */
export async function generatePuterImage(
    prompt: string, 
    model = "black-forest-labs/FLUX.1-schnell", 
    quality: "low" | "medium" | "high" | "hd" | "standard" = "hd"
): Promise<string | null> {
    if (typeof window === 'undefined') return null;
    
    const isLoaded = await waitForPuter();
    if (!isLoaded) {
        console.error("Puter.js failed to load within timeout.");
        return null;
    }

    try {
        console.log(`Generating image with Puter using model: ${model}...`);
        
        let options: any = { model };
        if (model.includes('gpt-image') || model.includes('dall-e')) options.quality = quality;

        try {
            const imgElement = await window.puter.ai.txt2img(prompt, options);
            if (imgElement?.src) return imgElement.src;
        } catch (firstError) {
            console.warn(`Initial Puter model ${model} failed, trying fallback gpt-image-1...`);
            const fallbackImg = await window.puter.ai.txt2img(prompt, { model: 'gpt-image-1', quality: 'low' });
            if (fallbackImg?.src) return fallbackImg.src;
            throw firstError; // if fallback also fails
        }
        
        return null;
    } catch (error: any) {
        console.error("Puter Image Error Status:", error.status);
        console.error("Puter Image Error Message:", error.message || "Unknown error");
        return null;
    }
}
