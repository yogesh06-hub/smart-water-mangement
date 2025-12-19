document.addEventListener('DOMContentLoaded', () => {
    const addConnectionBtn = document.getElementById('add-connection-btn');
    const findPathBtn = document.getElementById('find-path-btn');
    const clearGraphBtn = document.getElementById('clear-graph-btn');
    const resultDisplay = document.getElementById('result-display');

    // Add a connection
    addConnectionBtn.addEventListener('click', async () => {
        const fromNode = document.getElementById('from-node').value.trim();
        const toNode = document.getElementById('to-node').value.trim();
        const weight = document.getElementById('weight').value.trim();

        if (!fromNode || !toNode || !weight) {
            alert('Please fill all fields!');
            return;
        }

        try {
            const response = await fetch('/add_connection', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    from: fromNode,
                    to: toNode,
                    weight: parseInt(weight, 10)
                }),
            });

            const data = await response.json();
            resultDisplay.textContent = `Connection added: ${fromNode} → ${toNode} (Weight: ${weight})`;
        } catch (error) {
            resultDisplay.textContent = 'Error adding connection: ' + error;
        }
    });

    // Find shortest path
    findPathBtn.addEventListener('click', async () => {
        const startNode = document.getElementById('start-node').value.trim();
        const endNode = document.getElementById('end-node').value.trim();

        if (!startNode || !endNode) {
            alert('Please enter both start and end nodes!');
            return;
        }

        try {
            const response = await fetch('/get_shortest_path', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    from: startNode,
                    to: endNode
                }),
            });

            const data = await response.json();

            if (data.error) {
                resultDisplay.textContent = `Error: ${data.error}`;
            } else {
                resultDisplay.textContent = 
                    `Shortest Path from ${data.start} to ${data.end}:\n` +
                    `Path: ${data.path.join(' → ')}\n` +
                    `Total Distance: ${data.distance}`;
            }
        } catch (error) {
            resultDisplay.textContent = 'Error finding path: ' + error;
        }
    });

    // Clear the graph
    clearGraphBtn.addEventListener('click', async () => {
        try {
            const response = await fetch('/clear_graph', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();
            resultDisplay.textContent = data.message;
        } catch (error) {
            resultDisplay.textContent = 'Error clearing graph: ' + error;
        }
    });
});