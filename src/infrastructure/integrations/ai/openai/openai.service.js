// From Libraries
import OpenAI from "openai";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

const openai = new OpenAI({
    apiKey: config.openaiApiKey,
});

export const getTextEmbedding = async (input) => {
    const response = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: input,
        encoding_format: "float",
    });

    return response.data[0].embedding;

    // const models = await openai.models.list();
    // console.log("Modele disponibile:");
    // models.data.forEach((model) => {
    //     console.log(`- ${model.id}`);
    // });
    // return models;
};
