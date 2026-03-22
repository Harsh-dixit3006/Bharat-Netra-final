from flask import Flask, jsonify
from flask_cors import CORS
from ids import start_ids, alerts_history
import threading

app = Flask(__name__)
CORS(app)

@app.route('/alerts', methods=['GET'])
def get_alerts():
    return jsonify({
        "status": "success",
        "alerts": alerts_history,
        "is_under_attack": len(alerts_history) > 0 and (alerts_history[-1]["severity"] in ["MEDIUM", "HIGH"])
    })

if __name__ == '__main__':
    # Start the IDS sniffer in a background thread
    ids_thread = threading.Thread(target=start_ids, daemon=True)
    ids_thread.start()
    
    print("Starting Flask API on port 5000...")
    app.run(host='0.0.0.0', port=5000)
