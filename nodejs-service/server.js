const express = require('express');
const axios = require('axios');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const PORT = 3000;
const PYTHON_URL = 'http://localhost:5001';

// Route 1: Simple test endpoint
app.post('/api/calculate', async (req, res) => {
    console.log('Node.js received:', req.body);

    try {
        // Forward request to Python
        const pythonResponse = await axios.post(
            `${PYTHON_URL}/calculate`,
            req.body,
            {
                // Do NOT throw an error when Python returns 400
                validateStatus: () => true
            }
        );

        console.log('Python response:', pythonResponse.data);
        console.log('Python status:', pythonResponse.status);

        const result = pythonResponse.data;

        // If Python returned an error
        if (pythonResponse.status >= 400) {
            return res.status(pythonResponse.status).json({
                gateway_message: 'Python returned an error.',
                python_result: result
            });
        }

        // Save successful calculation to CSV
        const file = 'history.csv';

        if (!fs.existsSync(file)) {
            fs.writeFileSync(
                file,
                'timestamp,num1,num2,operation,result\n'
            );
        }

        const row =
            `${new Date().toISOString()},` +
            `${req.body.num1 || ''},` +
            `${req.body.num2 || ''},` +
            `${req.body.operation},` +
            `${result.result}\n`;

        fs.appendFileSync(file, row);

        // Return successful response
        res.json({
            gateway_message: 'Node.js successfully aggregated the data!',
            python_result: result
        });

    } catch (error) {
        console.error('Connection Error:', error.message);

        // Python service is actually unreachable
        res.status(500).json({
            error: 'Failed to reach Python service. Is it running on port 5001?'
        });
    }
});


// Route 3: System status check
app.get('/api/status', async (req, res) => {
    try {
        const ping = await axios.get(`${PYTHON_URL}/ping`);

        res.json({
            gateway: 'Node.js is running',
            python: ping.data
        });
    } catch (error) {
        res.status(500).json({
            gateway: 'Node.js is running',
            python: 'Python is NOT reachable'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Node.js Gateway: http://localhost:${PORT}`);
    console.log(`Python URL: ${PYTHON_URL}`);
});
