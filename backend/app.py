import os
from flask import Flask, jsonify, request

app = Flask(__name__)


@app.route("/")
def home():
    return jsonify({
        "message": "Backend Docker Container is Running!"
    })


@app.route("/health")
def health():
    return jsonify({
        "status": "OK"
    })


@app.route("/submit", methods=["POST"])
def submit_form():
    data = request.get_json(silent=True) or {}

    name = data.get("name")
    email = data.get("email")
    message = data.get("message")

    if not name or not email or not message:
        return jsonify({
            "success": False,
            "message": "All fields are required!"
        }), 400

    print("Received Form Data:")
    print("Name:", name)
    print("Email:", email)
    print("Message:", message)

    return jsonify({
        "success": True,
        "message": "Form submitted successfully to Flask Backend!",
        "data": {
            "name": name,
            "email": email,
            "message": message
        }
    }), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
