from flask import Flask, request, jsonify
import math

app = Flask(__name__)

@app.route('/calculate', methods=['POST'])
def calculate():

    data = request.get_json()

    num1 = data.get('num1', 0)
    num2 = data.get('num2', 0)
    operation = data.get('operation', 'add')

    if operation == 'add':
        result = num1 + num2

    elif operation == 'subtract':
        result = num1 - num2

    elif operation == 'multiply':
        result = num1 * num2

    elif operation == 'divide':
        if num2 == 0:
            return jsonify({
                'status': 'error',
                'input': data,
                'result': None,
                'message': 'Cannot divide by zero'
            }), 400

        result = num1 / num2

    elif operation == 'modulo':
        if num2 == 0:
            return jsonify({
                'status': 'error',
                'input': data,
                'result': None,
                'message': 'Cannot modulo by zero'
            }), 400

        result = num1 % num2

    elif operation == 'power':
        result = num1 ** num2

    elif operation == 'square_root':
        if num1 < 0:
            return jsonify({
                'status': 'error',
                'input': data,
                'result': None,
                'message': 'Cannot calculate square root of a negative number'
            }), 400

        result = math.sqrt(num1)

    else:
        return jsonify({
            'status': 'error',
            'input': data,
            'result': None,
            'message': 'Invalid operation'
        }), 400

    return jsonify({
        'status': 'success',
        'input': data,
        'result': result,
        'message': 'Python processed your request!'
    })


@app.route('/ping', methods=['GET'])
def ping():
    return jsonify({'status': 'Python is running!'})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)