import '@testing-library/jest-dom'
import { render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import filesReducer from '../../store/filesSlice'
import FilesTable from '../FilesTable'

const MOCK_DATA = [
  {
    file: 'test2.csv',
    lines: [
      { text: 'vK', number: 507645, hex: '09f79d86a55c1dede3f23d97f7421ea0' }
    ]
  }
]

function renderWithStore (preloadedState = {}) {
  const store = configureStore({
    reducer: { files: filesReducer },
    preloadedState
  })
  return render(
    <Provider store={store}>
      <FilesTable />
    </Provider>
  )
}

describe('FilesTable', () => {
  beforeEach(() => {
    global.fetch = jest.fn()
  })

  afterEach(() => {
    jest.resetAllMocks()
  })

  it('muestra spinner mientras carga', () => {
    global.fetch = jest.fn(() => new Promise(() => {})) // nunca resuelve
    renderWithStore()
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
  })

  it('muestra los datos en la tabla cuando la carga es exitosa', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(MOCK_DATA) })
    )

    renderWithStore()

    await waitFor(() => {
      expect(screen.getByText('test2.csv')).toBeInTheDocument()
      expect(screen.getByText('vK')).toBeInTheDocument()
      expect(screen.getByText('507645')).toBeInTheDocument()
    })
  })

  it('muestra mensaje de error si la llamada falla', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: false })
    )

    renderWithStore()

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('muestra los headers de la tabla correctamente', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(MOCK_DATA) })
    )

    renderWithStore()

    await waitFor(() => {
      expect(screen.getByText('File Name')).toBeInTheDocument()
      expect(screen.getByText('Text')).toBeInTheDocument()
      expect(screen.getByText('Number')).toBeInTheDocument()
      expect(screen.getByText('Hex')).toBeInTheDocument()
    })
  })
})
