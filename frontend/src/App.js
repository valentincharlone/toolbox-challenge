import { Navbar, Container } from 'react-bootstrap'
import FilesTable from './components/FilesTable'
import 'bootstrap/dist/css/bootstrap.min.css'

function App () {
  return (
    <>
      <Navbar  variant='dark' style={{backgroundColor: "#ff6666"}}>
        <Container>
          <Navbar.Brand style={{fontWeight: "bold"}}>React Test App</Navbar.Brand>
        </Container>
      </Navbar>

      <Container className='mt-4'>
        <FilesTable />
      </Container>
    </>
  )
}

export default App
