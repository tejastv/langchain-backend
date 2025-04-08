// import { ChatOpenAI } from "@langchain/openai";
import { CSVLoader } from "@langchain/community/document_loaders/fs/csv";
import { OpenAIEmbeddings } from "@langchain/openai";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const createAgent = async () => {
  // Load CSV data
  const loader = new CSVLoader("./assets/member-data.csv");
  const docs = await loader.load();

  // Embed and store
  const vectorStore = await MemoryVectorStore.fromDocuments(
    docs,
    new OpenAIEmbeddings()
  );

  const retriever = vectorStore.asRetriever();

  // Create a prompt
  const prompt = PromptTemplate.fromTemplate(`
      You are a helpful assistant. Use the following context to answer the question.

      Context:
      {context}

      Question:
      {question}
      `);

  // Create the LLM chain
  const chain = RunnableSequence.from([
    {
      context: async ({ input_documents }) =>
        input_documents.map((doc) => doc.pageContent).join("\n\n"),
      question: ({ question }) => question,
    },
    prompt,
    new ChatGoogleGenerativeAI({
      model: "gemini-2.0-flash",
      maxOutputTokens: 2048,
    }),
    new StringOutputParser(),
  ]);

  return async (query) => {
    const relevantDocs = await retriever._getRelevantDocuments(query);
    const response = await chain.invoke({
      input_documents: relevantDocs,
      question: query,
    });
    return response;
  };
};

export default createAgent;
