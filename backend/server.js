const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

app.get('/', (req, res) => {
    res.send('Backend is running 🚑');
});

app.listen(5000, () => {
    console.log('Server running on port 5000, yayy!');
});

// staged changes - thse can be committed 
// changes - these need to be staged before committing