import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export async function chunkText(
    text: string
) {

    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,      // Maximum size of each chunk
        chunkOverlap: 200,    // Number of characters to overlap between chunks
        separators: [ "\\n\\n", "\\n", " ", "" ] // Hierarchy of separators
    });

    const output = await splitter.splitText(text);

    return output;
    // Example output might be:
    // [
    //   "Your long text goes here. It has multiple sentences and paragraphs.\\n\\nNew paragraph",
    //   "New paragraph starts here, with more content."
    // ]

}