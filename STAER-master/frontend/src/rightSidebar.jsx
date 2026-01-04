import styled from "styled-components";

export const Sidebar = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  width: ${(props) => props.width}px;
  height: 100vh;
  background-color: #ffffff; /* Fundo Branco */
  box-shadow: -2px 0 5px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  z-index: 1500;
  padding: 20px;
  color: #333333; /* Texto Escuro */
`;

export const ResizeImage = styled.div`
  position: absolute;
  top: 20px;
  left: 10px;
  width: 40px;
  height: 40px;
  cursor: pointer;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    width: 100%;
    height: 100%;
    filter: invert(0); /* Garante que o ícone se vê bem no branco */
  }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  background-color: #ffffff;

  th, td {
    border: 1px solid #dddddd;
    padding: 8px;
    text-align: left;
    font-size: 13px;
  }

  th {
    background-color: #f8f9fa;
    color: #333333;
    font-weight: bold;
  }

  tr:nth-child(even) {
    background-color: #f2f2f2;
  }

  tr:hover {
    background-color: #e9ecef;
    cursor: pointer;
  }
`;