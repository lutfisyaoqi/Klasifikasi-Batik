const axios = require('axios');

const mlEndpoint = process.env.ML_SERVICE_URL;

async function sendToMlService(imagePath) {
  const formData = new (require('form-data'))();
  const fs = require('fs');
  formData.append('image', fs.createReadStream(imagePath));

  const response = await axios.post(mlEndpoint, formData, {
    headers: { ...formData.getHeaders() },
    timeout: 60000,
  });

  return response.data;
}

module.exports = { sendToMlService };