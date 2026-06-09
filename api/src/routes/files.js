const express = require('express')
const { getFileList, getFilesData } = require('../services/filesService')

const router = express.Router()

// GET /files/list — lista los archivos disponibles (punto opcional)
router.get('/list', async (req, res) => {
  try {
    const files = await getFileList()
    res.json({ files })
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener la lista de archivos' })
  }
})

// GET /files/data?fileName=<nombre> — devuelve los datos formateados
router.get('/data', async (req, res) => {
  try {
    const { fileName } = req.query
    const data = await getFilesData(fileName || null)
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: 'Error al procesar los archivos' })
  }
})

module.exports = router
