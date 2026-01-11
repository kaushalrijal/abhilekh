
import { pipeline } from '@xenova/transformers';
import { Pinecone } from '@pinecone-database/pinecone';

// Initialize embedding pipeline (runs once)
const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

// Initialize Pinecone
const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY || "" });
export const index = pc.index(process.env.PINECONE_INDEX_NAME || "chari");

// Function to create embeddings
export async function createEmbedding(text: string) {
  const output = await embedder(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

// Store paragraph
export async function storeParagraph(id: string, paragraph: string, metadata: Record<string, any>) {

  const embedding = await createEmbedding(paragraph);
  console.log(embedding.length)

  await index.upsert([ {
    id: `${id}-${metadata.chunkIndex}`,
    values: embedding,
    metadata: metadata
  } ]);

}

// Search with short query
export async function search(query: string, topK = 10) {
  const queryEmbedding = await createEmbedding(query);

  const results = await index.query({
    vector: queryEmbedding,
    topK: topK,
    includeMetadata: true
  });

  return results.matches;
}

// await storeParagraph("101", `
//     This is an AI Fellowship 2025 certificate issued to PRABIN ACHARYA confirming their successful completion of the Microdegree™ in Artificial Intelligence program for the year 2025. The certificate bears the designation of CERTIFICATE and includes a signature line dated December 13, 2025, signed by Maskey in their capacity as CEO and Founder of Fusemachines Inc., the issuing organization. The document indicates that authenticity verification for this certificate can be performed by visiting the specific web address https://verifycertificates.fuseclassroom.com, which appears to be the official verification portal maintained by Fuse Classroom under Fuse Machines Inc. The certificate format follows a formal completion certificate structure typically used for educational and professional certification programs in the technology sector.`)

// const result = await search("anish ghimire")
// console.log(result)