import { OllamaEmbeddings } from '@langchain/ollama'

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434'
const EMBEDDING_MODEL = process.env.OLLAMA_EMBEDDING_MODEL || 'embeddinggemma:300m'

let embeddingsInstance: OllamaEmbeddings | null = null

/**
 * 获取 Ollama Embedding 模型实例（单例）
 */
export function getEmbeddingsModel(): OllamaEmbeddings {
    if (!embeddingsInstance) {
        embeddingsInstance = new OllamaEmbeddings({
            model: EMBEDDING_MODEL,
            baseUrl: OLLAMA_BASE_URL
        })
    }
    return embeddingsInstance
}

/**
 * 将单段文本转为 embedding 向量
 */
export async function embedText(text: string): Promise<number[]> {
    const embeddings = getEmbeddingsModel()
    return await embeddings.embedQuery(text)
}

/**
 * 批量将文本转为 embedding 向量
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
    const embeddings = getEmbeddingsModel()
    return await embeddings.embedDocuments(texts)
}

/**
 * 探测当前 embedding 模型的向量维度
 */
export async function getEmbeddingVectorSize(): Promise<number> {
    const vector = await embedText('test')
    return vector.length
}
