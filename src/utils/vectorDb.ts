import { v4 as uuid } from "uuid"

export async function storeVector(
  vector: number[],
  metadata: Record<string, any>
): Promise<string> {
  const vectorId = uuid()

  // Example:
  // await pinecone.upsert({
  //   id: vectorId,
  //   values: vector,
  //   metadata
  // })

  return vectorId
}
