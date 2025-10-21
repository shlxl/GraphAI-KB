
document.addEventListener('DOMContentLoaded', function() {
    const container = document.getElementById('graph-container');
    const width = container.clientWidth;
    const height = container.clientHeight;

    const svg = d3.select(container).append("svg")
        .attr("width", width)
        .attr("height", height)
        .call(d3.zoom().on("zoom", function (event) {
            g.attr("transform", event.transform)
        }));

    const g = svg.append("g");

    let idToNoteMap = {}; // 用于存储 id 到笔记内容的映射

    // 修改这里的路径以指向你的 output 文件夹
    Promise.all([
        fetch('../output/knowledge_graph.json').then(response => response.json()),
        fetch('../output/id_to_note.json').then(response => response.json())
    ])
        .then(([graphData, noteMap]) => {
            if (!graphData.nodes || !graphData.links) {
                console.error("Knowledge graph JSON format is incorrect. Expected 'nodes' and 'links' properties.");
                return;
            }
            idToNoteMap = noteMap; // 保存映射
            renderGraph(graphData);
        })
        .catch(error => {
            console.error('Error fetching or parsing data:', error);
            g.append("text")
             .attr("x", width / 2)
             .attr("y", height / 2)
             .attr("text-anchor", "middle")
             .text("Error: Could not load graph data or note map.");
        });

    function renderGraph(graph) {
        console.log("renderGraph called");
        const simulation = d3.forceSimulation(graph.nodes)
            .force("link", d3.forceLink(graph.links).id(d => d.id).distance(100))
            .force("charge", d3.forceManyBody().strength(-300))
            .force("center", d3.forceCenter(width / 2, height / 2));

        const link = g.append("g")
            .attr("class", "links")
            .selectAll("line")
            .data(graph.links)
            .enter().append("line")
            .attr("class", "link");

        const node = g.append("g")
            .attr("class", "nodes")
            .selectAll("g")
            .data(graph.nodes)
            .enter().append("g")
            .attr("class", "node")
            .call(drag(simulation));
        console.log("node defined:", node);

        node.append("circle")
            .attr("r", d => d.type === 'Note' ? 12 : 7) // 稍微增大半径差异
            .attr("fill", d => d.type === 'Note' ? '#4CAF50' : '#2196F3') // 使用更鲜明的颜色
            .attr("stroke", "#fff") // 添加白色描边
            .attr("stroke-width", 1.5);

        node.append("text")
            .text(d => d.label)
            .attr('x', 0)
            .attr('y', -15)
            .attr("fill", "black"); // 明确设置文本颜色为黑色

        const nodeDetailsPanel = d3.select("#node-details-panel");
        const detailId = d3.select("#detail-id");
        const detailLabel = d3.select("#detail-label");
        const detailType = d3.select("#detail-type");
        const detailContent = d3.select("#detail-content");

        node.on("click", (event, d) => {
            nodeDetailsPanel.style("display", "block");
            detailId.text(d.id);
            detailLabel.text(d.label);
            detailType.text(d.type);
            
            if (d.type === 'Note') {
                const noteData = idToNoteMap[d.id];
                if (noteData) {
                    // 使用 marked.js 将 Markdown 转换为 HTML
                    detailContent.html(`<h4>笔记内容:</h4>${marked.parse(noteData.content)}`);
                } else {
                    detailContent.html(`<h4>笔记内容:</h4><p>未找到内容。</p>`);
                }
            } else {
                // 对于其他类型节点，显示所有属性
                detailContent.html(`<h4>所有属性:</h4><pre>${JSON.stringify(d, null, 2)}</pre>`);
            }
        });

        simulation.on("tick", () => {
            link
                .attr("x1", d => d.source.x)
                .attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x)
                .attr("y2", d => d.target.y);

            node
                .attr("transform", d => `translate(${d.x},${d.y})`);
        });

        // 搜索功能
        const searchInput = document.getElementById('search-input');
        const searchButton = document.getElementById('search-button');

        function searchNodes() {
            console.log("searchNodes called, node:", node);
            const query = searchInput.value.toLowerCase();
            node.classed("highlight", false); // 移除所有高亮

            if (query) {
                node.filter(d => d.label.toLowerCase().includes(query) || d.id.toLowerCase().includes(query))
                    .classed("highlight", true);
            }
        }

        searchButton.addEventListener('click', searchNodes);
        searchInput.addEventListener('keyup', (event) => {
            if (event.key === 'Enter') {
                searchNodes();
            }
        });
    }

        const nodeDetailsPanel = d3.select("#node-details-panel");
        const detailId = d3.select("#detail-id");
        const detailLabel = d3.select("#detail-label");
        const detailType = d3.select("#detail-type");
        const detailContent = d3.select("#detail-content");

        node.on("click", (event, d) => {
            nodeDetailsPanel.style("display", "block");
            detailId.text(d.id);
            detailLabel.text(d.label);
            detailType.text(d.type);
            
            detailType.text(d.type);
            
            if (d.type === 'Note') {
                const noteData = idToNoteMap[d.id];
                if (noteData) {
                    // 使用 marked.js 将 Markdown 转换为 HTML
                    detailContent.html(`<h4>笔记内容:</h4>${marked.parse(noteData.content)}`);
                } else {
                    detailContent.html(`<h4>笔记内容:</h4><p>未找到内容。</p>`);
                }
            } else {
                // 对于其他类型节点，显示所有属性
                detailContent.html(`<h4>所有属性:</h4><pre>${JSON.stringify(d, null, 2)}</pre>`);
            }
        });



    function drag(simulation) {
        function dragstarted(event, d) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event, d) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event, d) {
            if (!event.active) simulation.alphaTarget(0);
            // 拖动结束后，固定节点位置
            d.fx = event.x;
            d.fy = event.y;
        }

        return d3.drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended);
    }
});
