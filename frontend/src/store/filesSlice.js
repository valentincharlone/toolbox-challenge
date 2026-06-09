import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

export const fetchFiles = createAsyncThunk(
  'files/fetchFiles',
  async (fileName) => {
    const url = fileName ? `/files/data?fileName=${fileName}` : '/files/data'
    const response = await fetch(url)
    if (!response.ok) throw new Error('Error al obtener los datos')
    return response.json()
  }
)

const filesSlice = createSlice({
  name: 'files',
  initialState: {
    data: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    fileNameFilter: ''
  },
  reducers: {
    setFileNameFilter (state, action) {
      state.fileNameFilter = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFiles.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchFiles.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchFiles.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  }
})

export const { setFileNameFilter } = filesSlice.actions
export default filesSlice.reducer
