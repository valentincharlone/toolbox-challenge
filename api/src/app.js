const express = require('express')
const cors = require('cors')
const filesRouter = require('./routes/files')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/files', filesRouter)

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`)
})

module.exports = app
