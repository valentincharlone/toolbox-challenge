const axios = require('axios')

const API_BASE = 'https://echo-serv.tbxnet.com/v1/secret'
const API_KEY = 'Bearer aSuperSecretKey'

const headers = { authorization: API_KEY }

async function getFileList () {
  const { data } = await axios.get(`${API_BASE}/files`, { headers })
  return data.files
}

async function downloadFile (filename) {
  const { data } = await axios.get(`${API_BASE}/file/${filename}`, { headers })
  return data
}

function parseCSV (filename, content) {
  const lines = content.split('\n').filter(Boolean)

  // La primera línea es el header, la ignoramos
  const [, ...rows] = lines

  const validLines = []

  for (const row of rows) {
    const parts = row.split(',')

    // Una línea válida tiene exactamente 4 columnas y ninguna vacía
    if (parts.length !== 4) continue

    const [file, text, number, hex] = parts.map(p => p.trim())

    if (!file || !text || !number || !hex) continue
    // El hex debe tener 32 caracteres
    if (hex.length !== 32) continue
    // El número debe ser un número válido
    if (isNaN(Number(number))) continue

    validLines.push({
      text,
      number: Number(number),
      hex
    })
  }

  return { file: filename, lines: validLines }
}

async function getFilesData (fileNameFilter) {
  const fileList = await getFileList()

  // Si hay filtro, solo procesamos ese archivo
  const filesToProcess = fileNameFilter
    ? fileList.filter(f => f === fileNameFilter)
    : fileList

  const results = await Promise.allSettled(
    filesToProcess.map(async (filename) => {
      const content = await downloadFile(filename)
      return parseCSV(filename, content)
    })
  )

  // Descartamos archivos que fallaron al descargarse y los que no tienen líneas válidas
  return results
    .filter(r => r.status === 'fulfilled' && r.value.lines.length > 0)
    .map(r => r.value)
}

module.exports = { getFileList, getFilesData }
