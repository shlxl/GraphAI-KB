
import json
import os
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np

def create_vector_store(data_path='../output/processed_notes.json', output_dir='../output'):
    """
    为处理过的笔记创建向量存储。
    """
    with open(data_path, 'r', encoding='utf-8') as f:
        notes = json.load(f)

    if not notes:
        print("No notes to process.")
        return

    # 使用预训练的模型来编码文本
    print("Loading sentence transformer model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    
    # 为笔记内容创建向量
    print("Encoding notes...")
    contents = [note['content'] for note in notes]
    embeddings = model.encode(contents, show_progress_bar=True)

    # 创建 FAISS 索引
    dimension = embeddings.shape[1]
    index = faiss.IndexFlatL2(dimension)
    index = faiss.IndexIDMap(index)
    
    ids = np.array([i for i, _ in enumerate(notes)])
    index.add_with_ids(embeddings.astype('float32'), ids)

    # 保存索引和笔记映射
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    faiss.write_index(index, os.path.join(output_dir, 'notes.index'))
    
    # 保存ID到原始笔记的映射
    id_to_note = {note['id']: note for note in notes}
    with open(os.path.join(output_dir, 'id_to_note.json'), 'w', encoding='utf-8') as f:
        json.dump(id_to_note, f, ensure_ascii=False, indent=4)

    print(f"✅ Vector store created and saved in {output_dir}")

if __name__ == '__main__':
    create_vector_store()
