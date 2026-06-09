import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Table,
  Spinner,
  Alert,
  Form,
  Button,
  InputGroup,
} from "react-bootstrap";
import { fetchFiles, setFileNameFilter } from "../store/filesSlice";

function FilesTable() {
  const dispatch = useDispatch();
  const { data, status, error, fileNameFilter } = useSelector(
    (state) => state.files,
  );

  useEffect(() => {
    dispatch(fetchFiles());
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(fetchFiles(fileNameFilter || undefined));
  };

  const handleClear = () => {
    dispatch(setFileNameFilter(""));
    dispatch(fetchFiles());
  };

  // Aplanar todos los archivos en filas para la tabla
  const rows = data.flatMap((file) =>
    file.lines.map((line, i) => ({
      key: `${file.file}-${i}`,
      fileName: file.file,
      ...line,
    })),
  );

  return (
    <>
      <Form onSubmit={handleSearch} className="mb-4">
        <InputGroup>
          <Form.Control
            placeholder="Filtrar por nombre de archivo (ej: test2.csv)"
            value={fileNameFilter}
            onChange={(e) => dispatch(setFileNameFilter(e.target.value))}
          />
          <Button
            type="submit"
            variant="danger"
            style={{ backgroundColor: "#ff6666", borderColor: "#ff6666" }}
          >
            Buscar
          </Button>
          {fileNameFilter && (
            <Button variant="outline-secondary" onClick={handleClear}>
              Limpiar
            </Button>
          )}
        </InputGroup>
      </Form>

      {status === "loading" && (
        <div className="text-center py-5" data-testid="loading-spinner">
          <Spinner animation="border" variant="danger" />
        </div>
      )}

      {status === "failed" && <Alert variant="danger">{error}</Alert>}

      {status === "succeeded" && (
        <Table bordered striped responsive>
          <thead>
            <tr>
              <th>File Name</th>
              <th>Text</th>
              <th>Number</th>
              <th>Hex</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-muted">
                  No hay datos disponibles
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.key}>
                  <td>{row.fileName}</td>
                  <td>{row.text}</td>
                  <td>{row.number}</td>
                  <td>{row.hex}</td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}
    </>
  );
}

export default FilesTable;
