const Prediction = require('../models/Prediction');
const { spawn } = require('child_process');
const path = require('path');

const getPrediction = async (req, res) => {
  const { inputFeatures } = req.body;
  const userId = req.user._id;

  try {
    const pythonBin = process.env.PYTHON_BIN || 'python3';
    const pythonScriptPath = path.join(__dirname, '..', '..', 'ml_model', 'predict_api.py');
    const pythonProcess = spawn(pythonBin, [pythonScriptPath, JSON.stringify(inputFeatures)]);

    let dataString = '';
    let errorString = '';
    let hasSpawnError = false;

    pythonProcess.stdout.on('data', (data) => {
      dataString += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      const chunk = data.toString();
      errorString += chunk;
      console.error(`Python error: ${chunk}`);
    });

    pythonProcess.on('error', (error) => {
      hasSpawnError = true;
      console.error(`Python process failed to start: ${error.message}`);
      if (!res.headersSent) {
        res.status(500).json({
          message: 'Prediction service failed to start',
          details: error.message,
        });
      }
    });

    pythonProcess.on('close', async (code) => {
      if (hasSpawnError || res.headersSent) {
        return;
      }

      if (code !== 0) {
        return res.status(500).json({
          message: 'Error in Python script',
          details: errorString.trim() || `Exited with code ${code}`,
        });
      }

      try {
        const mlResult = JSON.parse(dataString);
        
        const prediction = await Prediction.create({
          userId,
          inputFeatures,
          result: mlResult.result,
          accuracy: mlResult.accuracy,
        });

        res.status(201).json(prediction);
      } catch (parseError) {
        console.error(`Parse error: ${parseError}`);
        res.status(500).json({ message: 'Error parsing ML result', details: dataString });
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const history = await Prediction.find({ userId: req.user._id }).sort({ timestamp: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteHistoryItem = async (req, res) => {
  try {
    console.log(`Attempting to delete record: ${req.params.id} for user: ${req.user._id}`);
    const prediction = await Prediction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!prediction) {
      console.log('Record not found or user not authorized');
      return res.status(404).json({ message: 'Record not found' });
    }
    console.log('Delete successful');
    res.json({ message: 'Record deleted successfully' });
  } catch (err) {
    console.error(`Delete error: ${err.message}`);
    res.status(500).json({ message: err.message });
  }
};

const clearHistory = async (req, res) => {
  try {
    console.log(`Clearing all history for user: ${req.user._id}`);
    await Prediction.deleteMany({ userId: req.user._id });
    res.json({ message: 'History cleared successfully' });
  } catch (err) {
    console.error(`Clear history error: ${err.message}`);
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getPrediction, getHistory, deleteHistoryItem, clearHistory };
