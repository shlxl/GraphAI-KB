
import json
import os
import spacy
from collections import Counter

def create_knowledge_graph(data_path='../output/processed_notes.json', output_path='../output/knowledge_graph.json'):
    """
    从处理过的笔记中提取实体和关系，构建知识图谱。
    """
    with open(data_path, 'r', encoding='utf-8') as f:
        notes = json.load(f)

    # 加载 spaCy 模型
    print("Loading spaCy model...")
    try:
        nlp = spacy.load("zh_core_web_sm")
    except OSError:
        print("spaCy model 'zh_core_web_sm' not found. Please run 'python -m spacy download zh_core_web_sm'")
        return

    nodes = {}
    edges = []

    print("Processing notes to build graph...")
    for note in notes:
        doc_id = note['id']
        doc_title = note['title']
        
        # 节点代表每个文档
        nodes[doc_id] = {'id': doc_id, 'label': doc_title, 'type': 'Note'}

        # 使用 spaCy 进行命名实体识别 (NER)
        doc = nlp(note['content'])
        entities = [ent.text for ent in doc.ents if ent.label_ in ['PERSON', 'ORG', 'GPE', 'PRODUCT', 'WORK_OF_ART']]
        
        # 提取最常见的实体作为关键词
        common_entities = [item for item, count in Counter(entities).most_common(5)]

        for entity in common_entities:
            # 添加实体节点
            if entity not in nodes:
                nodes[entity] = {'id': entity, 'label': entity, 'type': 'Entity'}
            # 连接文档节点和实体节点
            edges.append({'from': doc_id, 'to': entity, 'label': 'contains'})

    # 将节点集合转换为 D3.js 兼容的格式
    final_nodes = list(nodes.values())
    
    # D3.js 需要 source 和 target 格式
    final_edges = [{'source': e['from'], 'target': e['to'], 'label': e['label']} for e in edges]

    graph_data = {
        'nodes': final_nodes,
        'links': final_edges
    }

    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(graph_data, f, ensure_ascii=False, indent=4)

    print(f"✅ Knowledge graph created and saved to {output_path}")

if __name__ == '__main__':
    create_knowledge_graph()
