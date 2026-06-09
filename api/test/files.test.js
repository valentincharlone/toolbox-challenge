const { expect } = require('chai')
const sinon = require('sinon')
const axios = require('axios')

// Importamos el servicio después de tener los stubs listos
const filesService = require('../src/services/filesService')

const MOCK_FILE_LIST = ['file1.csv', 'file2.csv', 'file3.csv']

const MOCK_CSV_VALID = `file,text,number,hex
file1.csv,RgTya,64075909,70ad29aacf0b690b0467fe2b2767f765
file1.csv,AtjW,6,d33a8ca5d36d3106219f66f939774cf5`

const MOCK_CSV_WITH_ERRORS = `file,text,number,hex
file2.csv,ValidText,12345,abcdef1234567890abcdef1234567890
file2.csv,,missing,abcdef1234567890abcdef1234567890
file2.csv,OnlyTwo,columns
file2.csv,ShortHex,99,tooshort`

describe('filesService', () => {
  let axiosGetStub

  beforeEach(() => {
    axiosGetStub = sinon.stub(axios, 'get')
  })

  afterEach(() => {
    sinon.restore()
  })

  describe('getFileList', () => {
    it('debe retornar la lista de archivos del API externo', async () => {
      axiosGetStub.resolves({ data: { files: MOCK_FILE_LIST } })

      const result = await filesService.getFileList()

      expect(result).to.deep.equal(MOCK_FILE_LIST)
      expect(axiosGetStub.calledOnce).to.equal(true)
    })

    it('debe propagar el error si el API externo falla', async () => {
      axiosGetStub.rejects(new Error('Network error'))

      try {
        await filesService.getFileList()
        expect.fail('Debería haber lanzado un error')
      } catch (err) {
        expect(err.message).to.equal('Network error')
      }
    })
  })

  describe('getFilesData', () => {
    it('debe retornar datos formateados correctamente de archivos válidos', async () => {
      // Primera llamada: lista de archivos
      axiosGetStub.onFirstCall().resolves({ data: { files: ['file1.csv'] } })
      // Segunda llamada: contenido del archivo
      axiosGetStub.onSecondCall().resolves({ data: MOCK_CSV_VALID })

      const result = await filesService.getFilesData(null)

      expect(result).to.be.an('array').with.lengthOf(1)
      expect(result[0].file).to.equal('file1.csv')
      expect(result[0].lines).to.be.an('array').with.lengthOf(2)
      expect(result[0].lines[0]).to.deep.equal({
        text: 'RgTya',
        number: 64075909,
        hex: '70ad29aacf0b690b0467fe2b2767f765'
      })
    })

    it('debe descartar líneas con datos incompletos o inválidos', async () => {
      axiosGetStub.onFirstCall().resolves({ data: { files: ['file2.csv'] } })
      axiosGetStub.onSecondCall().resolves({ data: MOCK_CSV_WITH_ERRORS })

      const result = await filesService.getFilesData(null)

      expect(result).to.be.an('array').with.lengthOf(1)
      // Solo la línea válida debe quedar
      expect(result[0].lines).to.have.lengthOf(1)
      expect(result[0].lines[0].text).to.equal('ValidText')
    })

    it('debe ignorar archivos que fallan al descargarse', async () => {
      axiosGetStub.onFirstCall().resolves({ data: { files: ['file1.csv', 'file2.csv'] } })
      axiosGetStub.onSecondCall().resolves({ data: MOCK_CSV_VALID })
      axiosGetStub.onThirdCall().rejects(new Error('404 Not Found'))

      const result = await filesService.getFilesData(null)

      // Solo file1 debe aparecer, file2 falló
      expect(result).to.be.an('array').with.lengthOf(1)
      expect(result[0].file).to.equal('file1.csv')
    })

    it('debe filtrar por fileName cuando se pasa el parámetro', async () => {
      axiosGetStub.onFirstCall().resolves({ data: { files: ['file1.csv', 'file2.csv', 'file3.csv'] } })
      axiosGetStub.onSecondCall().resolves({ data: MOCK_CSV_VALID })

      const result = await filesService.getFilesData('file1.csv')

      // Solo se procesó file1.csv
      expect(axiosGetStub.callCount).to.equal(2)
      expect(result[0].file).to.equal('file1.csv')
    })

    it('debe retornar array vacío si todos los archivos fallan', async () => {
      axiosGetStub.onFirstCall().resolves({ data: { files: ['file1.csv'] } })
      axiosGetStub.onSecondCall().rejects(new Error('Server error'))

      const result = await filesService.getFilesData(null)

      expect(result).to.be.an('array').with.lengthOf(0)
    })
  })
})
