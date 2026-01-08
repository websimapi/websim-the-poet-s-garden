export class PoetAI {
    constructor() {
        // Base topics to inspire
        this.topics = [
            "the quiet moon", "a gentle breeze", "the ocean's depth", 
            "a sturdy oak", "morning dew", "twilight shadows",
            "a lost memory", "hope blooming", "silence", "time's river"
        ];
    }

    async generatePoem() {
        const topic = this.topics[Math.floor(Math.random() * this.topics.length)];
        
        try {
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are a nature poet. Write a short, evocative poem (4-8 lines) about "${topic}". 
                        Return JSON format: { "title": "string", "text": "string" }.`
                    },
                ],
                json: true,
            });
            
            return JSON.parse(completion.content);
        } catch (e) {
            console.error("The muse is silent:", e);
            // Fallback poem if AI fails
            return {
                title: "Nature's Whisper",
                text: "The wind does blow,\nThe flowers grow.\nA secret kept,\nWhere willow wept."
            };
        }
    }

    async speakPoem(text) {
        try {
            await websim.textToSpeech({
                text: text,
                voice: "en-female" // Soft voice for poetry
            });
        } catch (e) {
            console.error("Voice lost to the wind:", e);
        }
    }
}