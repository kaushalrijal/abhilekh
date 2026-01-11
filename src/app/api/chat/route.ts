import { searchDocumentChunks } from "@/lib/pinecone/handler";
import { createClient } from "@/lib/supabase/server";
import { createEmbedding } from "@/utils/embeddings";
import { NextRequest, NextResponse } from "next/server";
import { SearchResult } from "@/lib/pinecone/handler"
import { InferenceClient } from "@huggingface/inference";

const client = new InferenceClient(process.env.HF_API_KEY);

export async function POST(request: NextRequest) {
    try {
        // Step 1: Authenticate user
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Step 2: Parse and validate request body
        const body: { text: string } = await request.json();

        if (!body || !body.text)
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );

        const { text } = body;

        // Step 3: Generate embedding for search query
        let queryEmbedding: number[];
        try {
            queryEmbedding = await createEmbedding(text);
        } catch (error) {
            console.error("[Search] Failed to generate embedding:", error);
            return NextResponse.json(
                {
                    error: "Failed to generate search embedding",
                    details: error instanceof Error ? error.message : "Unknown error",
                },
                { status: 500 }
            );
        }

        // Step 4: Build filter and search Pinecone
        let searchResults: SearchResult[];
        try {
            searchResults = await searchDocumentChunks(queryEmbedding, 5);
        } catch (error) {
            console.error("[Search] Pinecone search failed:", error);
            return NextResponse.json(
                {
                    error: "Search failed",
                    details: error instanceof Error ? error.message : "Unknown error",
                },
                { status: 500 }
            );
        }

        let context = "";
        for (const result of searchResults) {
            context += result.metadata?.text + " [sourceID]:" + result.metadata?.documentId + "\n"
        }

        const chatCompletion = await client.chatCompletion({
            model: "MiniMaxAI/MiniMax-M2.1:novita",
            messages: [
                {
                    role: "system",
                    content: `You are a careful assistant.
                    Answer the question using ONLY the context below.
                    If the answer is not present, say "I don't know".
                    Output constraints:

                    Output plain text only

                    No headings, bullet points, or markdown

                    No emojis or symbols

                    No introductory or closing remarks

                    precise answer with no explanation

                    Do not add any external knowledge or assumptions
                    At last add id of source after exact "<<source>>" tag separated by comma with no styling or linebreaks

                    Context: 
                    ${context}
                    `
                },
                {
                    role: "user",
                    content: text,
                },
            ],
        });

        const llmContent = chatCompletion.choices[ 0 ].message.content

        if (!llmContent || llmContent.length === 0)
            throw new Error("LLM couldnt answer")

        return NextResponse.json(llmContent);

    } catch (error) {
        // Catch-all for unexpected errors
        console.error("[Search] Unexpected error:", error);
        return NextResponse.json(
            {
                error: "Internal server error",
                details: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}