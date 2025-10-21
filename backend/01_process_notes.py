
import os
import json
import re

def extract_title_and_clean_content(content):
    """
    从 Markdown 文本中提取一级标题作为标题，并移除所有标题语法。
    """
    title_match = re.search(r'^#\s+(.*)', content, re.MULTILINE)
    if title_match:
        title = title_match.group(1).strip()
        # 移除 Markdown 粗体和斜体
        title = re.sub(r'\*\*|__', '', title) # 移除粗体
        title = re.sub(r'\*|_', '', title)   # 移除斜体
    else:
        title = 'Untitled'
    
    # 移除所有 Markdown 标题
    cleaned_content = re.sub(r'^#+\s+.*', '', content, flags=re.MULTILINE).strip()
    
    return title, cleaned_content

def process_notes(notes_dir='../notes', output_dir='../output'):
    """
    处理所有 Markdown 笔记，提取元数据和内容。
    """
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    processed_data = []
    for filename in os.listdir(notes_dir):
        if filename.endswith('.md'):
            filepath = os.path.join(notes_dir, filename)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            title, cleaned_content = extract_title_and_clean_content(content)
            
            note_data = {
                'id': os.path.splitext(filename)[0],
                'title': title,
                'content': cleaned_content,
                'source': filename
            }
            processed_data.append(note_data)

    output_filepath = os.path.join(output_dir, 'processed_notes.json')
    with open(output_filepath, 'w', encoding='utf-8') as f:
        json.dump(processed_data, f, ensure_ascii=False, indent=4)
    
    print(f"✅ Notes processed. Data saved to {output_filepath}")

if __name__ == '__main__':
    # 脚本从 backend/ 目录运行，所以路径需要调整
    process_notes()
