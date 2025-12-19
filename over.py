from flask import Flask, request, jsonify, render_template
import math

app = Flask(__name__)

graph = {}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/add_connection', methods=['POST'])
def add_connection():
    data = request.get_json()
    from_node = data['from']
    to_node = data['to']
    weight = int(data['weight'])

    # Add connection in both directions
    graph.setdefault(from_node, []).append((to_node, weight))
    graph.setdefault(to_node, []).append((from_node, weight))

    return jsonify({"message": "Bidirectional connection added successfully!"})

@app.route('/get_shortest_path', methods=['POST'])
def get_shortest_path():
    data = request.get_json()
    start = data['from']
    end = data['to']
    
    # Ensure the nodes exist
    if start not in graph or end not in graph:
        return jsonify({"error": "One or both nodes not found in graph"}), 404
    
    result = single_pair_shortest_path(graph, start, end)
    
    if result is None:
        return jsonify({"error": "No path exists between the nodes"}), 404
    
    distance, path = result
    return jsonify({
        "start": start,
        "end": end,
        "distance": distance,
        "path": path
    })

def single_pair_shortest_path(g, start, end):
    # Dijkstra's algorithm for single-source shortest path
    nodes = set(g.keys())
    for neighbors in g.values():
        for node, _ in neighbors:
            nodes.add(node)
    
    if start not in nodes or end not in nodes:
        return None
    
    # Initialize distances
    distances = {node: math.inf for node in nodes}
    distances[start] = 0
    previous = {node: None for node in nodes}
    unvisited = set(nodes)
    
    while unvisited:
        # Get node with smallest distance
        current = min(unvisited, key=lambda node: distances[node])
        if distances[current] == math.inf:
            break  # Remaining nodes are unreachable
        
        if current == end:
            break  # Found the shortest path to the target
            
        unvisited.remove(current)
        
        # Update distances to neighbors
        for neighbor, weight in g.get(current, []):
            alt = distances[current] + weight
            if alt < distances[neighbor]:
                distances[neighbor] = alt
                previous[neighbor] = current
    
    # Reconstruct path
    if distances[end] == math.inf:
        return None
    
    path = []
    current = end
    while current is not None:
        path.append(current)
        current = previous[current]
    path.reverse()
    
    return (distances[end], path)

@app.route('/clear_graph', methods=['POST'])
def clear_graph():
    graph.clear()
    return jsonify({"message": "Graph cleared successfully!"})

if __name__ == '__main__':
    app.run(debug=True)
